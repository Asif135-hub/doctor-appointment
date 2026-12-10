"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppointmentStatus, SlotStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  availabilitySlotSchema,
  bulkAvailabilitySchema,
  doctorProfileSchema,
} from "@/lib/validations";
import { dateFromInput, isPastSlot, timeFromInput } from "@/lib/time";

function minutes(value: string) {
  const [hours, mins] = value.split(":").map(Number);
  return hours * 60 + mins;
}

function toTimeInput(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const mins = (totalMinutes % 60).toString().padStart(2, "0");
  return `${hours}:${mins}`;
}

async function requireDoctorId() {
  const session = await auth();
  const doctorId = session?.user?.doctorId;

  if (!doctorId) {
    redirect("/doctor/login");
  }

  return doctorId;
}

function revalidateDoctorViews(doctorId: string) {
  revalidatePath("/doctors");
  revalidatePath(`/doctors/${doctorId}`);
  revalidatePath("/doctor/dashboard");
  revalidatePath("/doctor/dashboard/availability");
}

export async function createAvailabilityAction(formData: FormData) {
  const doctorId = await requireDoctorId();
  const raw = {
    date: String(formData.get("date") ?? ""),
    startTime: String(formData.get("startTime") ?? ""),
    endTime: String(formData.get("endTime") ?? ""),
  };
  const parsed = availabilitySlotSchema.safeParse(raw);

  if (
    !parsed.success ||
    minutes(parsed.data.startTime) >= minutes(parsed.data.endTime)
  ) {
    redirect("/doctor/dashboard/availability?error=invalid");
  }

  const date = dateFromInput(parsed.data.date);
  const startTime = timeFromInput(parsed.data.startTime);
  const endTime = timeFromInput(parsed.data.endTime);

  if (isPastSlot(date, startTime)) {
    redirect("/doctor/dashboard/availability?error=past");
  }

  const overlapping = await prisma.availabilitySlot.findFirst({
    where: {
      doctorId,
      date,
      status: { not: SlotStatus.DISABLED },
      startTime: { lt: endTime },
      endTime: { gt: startTime },
    },
    select: { id: true },
  });

  if (overlapping) {
    redirect("/doctor/dashboard/availability?error=overlap");
  }

  const existingDisabled = await prisma.availabilitySlot.findUnique({
    where: {
      doctorId_date_startTime_endTime: {
        doctorId,
        date,
        startTime,
        endTime,
      },
    },
    select: { id: true, status: true },
  });

  if (existingDisabled) {
    if (existingDisabled.status !== SlotStatus.DISABLED) {
      redirect("/doctor/dashboard/availability?error=overlap");
    }
    await prisma.availabilitySlot.update({
      where: { id: existingDisabled.id },
      data: { status: SlotStatus.AVAILABLE },
    });
  } else {
    await prisma.availabilitySlot.create({
      data: { doctorId, date, startTime, endTime },
    });
  }

  revalidateDoctorViews(doctorId);
  redirect("/doctor/dashboard/availability?status=created");
}

export async function generateAvailabilityAction(formData: FormData) {
  const doctorId = await requireDoctorId();
  const raw = {
    date: String(formData.get("date") ?? ""),
    startTime: String(formData.get("startTime") ?? ""),
    endTime: String(formData.get("endTime") ?? ""),
    durationMinutes: Number(formData.get("durationMinutes") ?? 30),
  };
  const parsed = bulkAvailabilitySchema.safeParse(raw);

  if (!parsed.success) {
    redirect("/doctor/dashboard/availability?error=invalid");
  }

  const start = minutes(parsed.data.startTime);
  const end = minutes(parsed.data.endTime);

  if (start >= end || (end - start) % parsed.data.durationMinutes !== 0) {
    redirect("/doctor/dashboard/availability?error=invalid");
  }

  const date = dateFromInput(parsed.data.date);
  type ExistingDaySlot = {
    id: string;
    startTime: Date;
    endTime: Date;
    status: SlotStatus;
  };

  const existingSlots: ExistingDaySlot[] = await prisma.availabilitySlot.findMany({
    where: { doctorId, date },
    select: { id: true, startTime: true, endTime: true, status: true },
  });

  const activeSlots = existingSlots.filter(
    (slot: ExistingDaySlot) => slot.status !== SlotStatus.DISABLED,
  );
  const disabledByKey = new Map<string, string>();
  for (const slot of existingSlots) {
    if (slot.status === SlotStatus.DISABLED) {
      disabledByKey.set(
        `${slot.startTime.getTime()}-${slot.endTime.getTime()}`,
        slot.id,
      );
    }
  }

  const toCreate: {
    doctorId: string;
    date: Date;
    startTime: Date;
    endTime: Date;
  }[] = [];
  const toReenableIds: string[] = [];

  for (
    let cursor = start;
    cursor + parsed.data.durationMinutes <= end;
    cursor += parsed.data.durationMinutes
  ) {
    const slotStart = timeFromInput(toTimeInput(cursor));
    const slotEnd = timeFromInput(toTimeInput(cursor + parsed.data.durationMinutes));

    if (isPastSlot(date, slotStart)) {
      continue;
    }

    const overlapsActive = activeSlots.some(
      (existing) =>
        existing.startTime.getTime() < slotEnd.getTime() &&
        existing.endTime.getTime() > slotStart.getTime(),
    );

    if (overlapsActive) {
      continue;
    }

    const disabledId = disabledByKey.get(
      `${slotStart.getTime()}-${slotEnd.getTime()}`,
    );
    if (disabledId) {
      toReenableIds.push(disabledId);
    } else {
      toCreate.push({ doctorId, date, startTime: slotStart, endTime: slotEnd });
    }
  }

  let totalAdded = 0;

  if (toReenableIds.length > 0) {
    const reenabled = await prisma.availabilitySlot.updateMany({
      where: {
        id: { in: toReenableIds },
        doctorId,
        status: SlotStatus.DISABLED,
      },
      data: { status: SlotStatus.AVAILABLE },
    });
    totalAdded += reenabled.count;
  }

  if (toCreate.length > 0) {
    const inserted = await prisma.availabilitySlot.createMany({
      data: toCreate,
      skipDuplicates: true,
    });
    totalAdded += inserted.count;
  }

  revalidateDoctorViews(doctorId);
  redirect(`/doctor/dashboard/availability?status=generated&count=${totalAdded}`);
}

export async function disableAvailabilityAction(formData: FormData) {
  const doctorId = await requireDoctorId();
  const slotId = String(formData.get("slotId") ?? "");

  const updated = await prisma.availabilitySlot.updateMany({
    where: {
      id: slotId,
      doctorId,
      status: SlotStatus.AVAILABLE,
      appointments: {
        none: { status: AppointmentStatus.CONFIRMED },
      },
    },
    data: { status: SlotStatus.DISABLED },
  });

  if (updated.count !== 1) {
    redirect("/doctor/dashboard/availability?error=disable-failed");
  }

  revalidateDoctorViews(doctorId);
  redirect("/doctor/dashboard/availability?status=disabled");
}

export type ProfileFormState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<"specialization" | "phone" | "description", string>>;
  values?: {
    specialization: string;
    phone: string;
    description: string;
  };
};

export async function updateDoctorProfileAction(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const doctorId = await requireDoctorId();
  const raw = {
    specialization: String(formData.get("specialization") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    description: String(formData.get("description") ?? ""),
  };
  const parsed = doctorProfileSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: ProfileFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        (key === "specialization" || key === "phone" || key === "description") &&
        !fieldErrors[key]
      ) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      error: "Please fix the highlighted profile fields.",
      fieldErrors,
      values: raw,
    };
  }

  await prisma.doctor.update({
    where: { id: doctorId },
    data: {
      specialization: parsed.data.specialization,
      phone: parsed.data.phone || null,
      description: parsed.data.description || null,
    },
  });

  revalidatePath("/doctors");
  revalidatePath(`/doctors/${doctorId}`);
  revalidatePath("/doctor/dashboard/profile");
  return {
    success: "Profile updated.",
    values: {
      specialization: parsed.data.specialization,
      phone: parsed.data.phone ?? "",
      description: parsed.data.description ?? "",
    },
  };
}
