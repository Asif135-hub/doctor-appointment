"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  bookAppointment,
  BookingError,
  cancelAppointmentByDoctor,
  cancelAppointmentByToken,
  completeAppointmentByDoctor,
  createConfirmationProof,
} from "@/lib/booking-service";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { bookingSchema, cancellationTokenSchema } from "@/lib/validations";

export type BookingFormState = {
  error?: string;
  fieldErrors?: Partial<
    Record<"patientName" | "patientEmail" | "patientPhone" | "reason", string>
  >;
  values?: {
    patientName: string;
    patientEmail: string;
    patientPhone: string;
    reason: string;
  };
};

function revalidateBookingViews(doctorId?: string) {
  revalidatePath("/doctors");
  if (doctorId) {
    revalidatePath(`/doctors/${doctorId}`);
  }
  revalidatePath("/doctor/dashboard");
  revalidatePath("/doctor/dashboard/appointments");
  revalidatePath("/doctor/dashboard/availability");
}

export async function createAppointmentAction(
  _prevState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const raw = {
    doctorId: String(formData.get("doctorId") ?? ""),
    slotId: String(formData.get("slotId") ?? ""),
    patientName: String(formData.get("patientName") ?? ""),
    patientEmail: String(formData.get("patientEmail") ?? ""),
    patientPhone: String(formData.get("patientPhone") ?? ""),
    reason: String(formData.get("reason") ?? ""),
  };

  const values = {
    patientName: raw.patientName,
    patientEmail: raw.patientEmail,
    patientPhone: raw.patientPhone,
    reason: raw.reason,
  };

  const ip = getClientIpFromHeaders(await headers());
  const rate = checkRateLimit(`book:web:${ip}`, { limit: 10, windowMs: 60_000 });
  if (!rate.allowed) {
    return {
      error: "Too many booking attempts. Please wait a minute and try again.",
      values,
    };
  }

  const parsed = bookingSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: BookingFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        (key === "patientName" ||
          key === "patientEmail" ||
          key === "patientPhone" ||
          key === "reason") &&
        !fieldErrors[key]
      ) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      error: "Please fix the highlighted fields and try again.",
      fieldErrors,
      values,
    };
  }

  let appointmentId = "";
  let emailStatus = "not-configured";
  let doctorId = parsed.data.doctorId;

  try {
    const result = await bookAppointment(parsed.data);
    appointmentId = result.appointment.id;
    doctorId = result.appointment.doctorId;
    emailStatus = result.emailStatus;
  } catch (error) {
    if (error instanceof BookingError && error.code === "SLOT_NOT_AVAILABLE") {
      return {
        error: "This appointment slot is no longer available. Please pick another time.",
        values,
      };
    }
    console.error("Web appointment booking failed", error);
    return {
      error: "We could not complete your booking right now. Please try again.",
      values,
    };
  }

  revalidateBookingViews(doctorId);
  const proof = createConfirmationProof(appointmentId);
  redirect(
    `/appointment/confirmation?appointmentId=${appointmentId}&proof=${proof}&email=${emailStatus}`,
  );
}

export async function patientCancelAppointmentAction(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const parsed = cancellationTokenSchema.safeParse(token);

  if (!parsed.success) {
    redirect(`/cancel/${encodeURIComponent(token)}?result=invalid`);
  }

  let doctorId: string | undefined;
  try {
    const result = await cancelAppointmentByToken(parsed.data);
    doctorId = result.appointment.doctorId;
  } catch (error) {
    if (!(error instanceof BookingError)) {
      console.error("Patient appointment cancellation failed", error);
    }
    redirect(`/cancel/${encodeURIComponent(token)}?result=invalid`);
  }

  revalidateBookingViews(doctorId);
  redirect(`/cancel/${encodeURIComponent(token)}?result=cancelled`);
}

export async function doctorCancelAppointmentAction(formData: FormData) {
  const session = await auth();
  const doctorId = session?.user?.doctorId;
  const appointmentId = String(formData.get("appointmentId") ?? "");

  if (!doctorId) {
    redirect("/doctor/login");
  }

  try {
    await cancelAppointmentByDoctor(doctorId, appointmentId);
  } catch (error) {
    if (error instanceof BookingError && error.code === "PAST_APPOINTMENT") {
      redirect("/doctor/dashboard/appointments?error=past-appointment");
    }
    if (!(error instanceof BookingError)) {
      console.error("Doctor appointment cancellation failed", error);
    }
    redirect("/doctor/dashboard/appointments?error=cancel-failed");
  }

  revalidateBookingViews(doctorId);
  redirect("/doctor/dashboard/appointments?status=cancelled");
}

export async function doctorCompleteAppointmentAction(formData: FormData) {
  const session = await auth();
  const doctorId = session?.user?.doctorId;
  const appointmentId = String(formData.get("appointmentId") ?? "");

  if (!doctorId) {
    redirect("/doctor/login");
  }

  try {
    await completeAppointmentByDoctor(doctorId, appointmentId);
  } catch (error) {
    if (!(error instanceof BookingError)) {
      console.error("Doctor complete appointment failed", error);
    }
    redirect("/doctor/dashboard/appointments?error=complete-failed");
  }

  revalidateBookingViews(doctorId);
  redirect("/doctor/dashboard/appointments?status=completed");
}
