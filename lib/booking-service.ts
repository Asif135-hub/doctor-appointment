import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import {
  AppointmentStatus,
  CancelledBy,
  SlotStatus,
  type Appointment,
  type AvailabilitySlot,
  type Doctor,
  type User,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatDate, formatTime, isPastSlot } from "@/lib/time";
import {
  sendAppointmentConfirmation,
  sendDoctorCancellationNotification,
  sendPatientCancellationConfirmation,
} from "@/lib/email";

export type AppointmentWithDetails = Appointment & {
  slot: AvailabilitySlot;
  doctor: Doctor & { user: User };
};

type AppointmentTransactionClient = Pick<
  typeof prisma,
  "appointment" | "availabilitySlot"
>;

export type BookingInput = {
  doctorId: string;
  slotId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  reason?: string;
};

export type EmailDeliveryStatus = "sent" | "not-configured" | "failed";

export class BookingError extends Error {
  code:
    | "SLOT_NOT_AVAILABLE"
    | "INVALID_CANCELLATION_TOKEN"
    | "FORBIDDEN"
    | "PAST_APPOINTMENT";

  constructor(code: BookingError["code"]) {
    super(code);
    this.name = "BookingError";
    this.code = code;
  }
}

const fallbackHmacSecret = randomBytes(32).toString("hex");

function getConfirmationSecret() {
  return process.env.AUTH_SECRET || fallbackHmacSecret;
}

export function createConfirmationProof(appointmentId: string) {
  return createHmac("sha256", getConfirmationSecret())
    .update(`confirmation:${appointmentId}`)
    .digest("base64url");
}

export function verifyConfirmationProof(
  appointmentId: string,
  proof: string | undefined,
) {
  if (!proof) return false;
  const expected = createConfirmationProof(appointmentId);
  const a = Buffer.from(expected);
  const b = Buffer.from(proof);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function buildCancellationUrl(token: string) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${baseUrl}/cancel/${token}`;
}

function buildEmailDetails(appointment: AppointmentWithDetails) {
  return {
    doctorName: appointment.doctor.user.name,
    appointmentDate: formatDate(appointment.slot.date),
    appointmentTime: `${formatTime(appointment.slot.startTime)} - ${formatTime(
      appointment.slot.endTime,
    )}`,
    patientName: appointment.patientName,
    patientEmail: appointment.patientEmail,
    patientPhone: appointment.patientPhone,
    cancellationUrl: buildCancellationUrl(appointment.cancellationToken),
  };
}

export async function bookAppointment(input: BookingInput): Promise<{
  appointment: AppointmentWithDetails;
  emailStatus: EmailDeliveryStatus;
}> {
  const appointment = await prisma.$transaction(async (tx) => {
    const db = tx as unknown as AppointmentTransactionClient;
    const slot = await db.availabilitySlot.findUnique({
      where: { id: input.slotId },
    });

    if (
      !slot ||
      slot.doctorId !== input.doctorId ||
      slot.status !== SlotStatus.AVAILABLE ||
      isPastSlot(slot.date, slot.startTime)
    ) {
      throw new BookingError("SLOT_NOT_AVAILABLE");
    }

    const updated = await db.availabilitySlot.updateMany({
      where: {
        id: input.slotId,
        doctorId: input.doctorId,
        status: SlotStatus.AVAILABLE,
      },
      data: { status: SlotStatus.BOOKED },
    });

    if (updated.count !== 1) {
      throw new BookingError("SLOT_NOT_AVAILABLE");
    }

    const created = await db.appointment.create({
      data: {
        doctorId: input.doctorId,
        slotId: input.slotId,
        patientName: input.patientName,
        patientEmail: input.patientEmail,
        patientPhone: input.patientPhone,
        reason: input.reason || null,
        cancellationToken: randomBytes(48).toString("base64url"),
      },
      include: {
        slot: true,
        doctor: { include: { user: true } },
      },
    });

    return created as AppointmentWithDetails;
  });

  let emailStatus: EmailDeliveryStatus = "not-configured";
  try {
    const result = await sendAppointmentConfirmation(buildEmailDetails(appointment));
    emailStatus = result.delivered ? "sent" : "not-configured";
  } catch (error) {
    console.error("Appointment confirmation email failed", error);
    emailStatus = "failed";
  }

  return { appointment, emailStatus };
}

export async function cancelAppointmentByToken(token: string): Promise<{
  appointment: AppointmentWithDetails;
  emailStatus: EmailDeliveryStatus;
}> {
  const appointment = await prisma.$transaction(async (tx) => {
    const db = tx as unknown as AppointmentTransactionClient;
    const found = await db.appointment.findUnique({
      where: { cancellationToken: token },
      include: { slot: true, doctor: { include: { user: true } } },
    });

    if (
      !found ||
      found.status !== AppointmentStatus.CONFIRMED ||
      isPastSlot(found.slot.date, found.slot.startTime)
    ) {
      throw new BookingError("INVALID_CANCELLATION_TOKEN");
    }

    await db.appointment.update({
      where: { id: found.id },
      data: {
        status: AppointmentStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelledBy: CancelledBy.PATIENT,
      },
    });

    await db.availabilitySlot.update({
      where: { id: found.slotId },
      data: { status: SlotStatus.AVAILABLE },
    });

    return found as AppointmentWithDetails;
  });

  let emailStatus: EmailDeliveryStatus = "not-configured";
  try {
    const result = await sendPatientCancellationConfirmation(buildEmailDetails(appointment));
    emailStatus = result.delivered ? "sent" : "not-configured";
  } catch (error) {
    console.error("Patient cancellation confirmation email failed", error);
    emailStatus = "failed";
  }

  return { appointment, emailStatus };
}

export async function cancelAppointmentByDoctor(
  doctorId: string,
  appointmentId: string,
): Promise<{
  appointment: AppointmentWithDetails;
  emailStatus: EmailDeliveryStatus;
}> {
  const appointment = await prisma.$transaction(async (tx) => {
    const db = tx as unknown as AppointmentTransactionClient;
    const found = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { slot: true, doctor: { include: { user: true } } },
    });

    if (
      !found ||
      found.doctorId !== doctorId ||
      found.status !== AppointmentStatus.CONFIRMED
    ) {
      throw new BookingError("FORBIDDEN");
    }

    if (isPastSlot(found.slot.date, found.slot.endTime)) {
      throw new BookingError("PAST_APPOINTMENT");
    }

    await db.appointment.update({
      where: { id: found.id },
      data: {
        status: AppointmentStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelledBy: CancelledBy.DOCTOR,
      },
    });

    if (!isPastSlot(found.slot.date, found.slot.startTime)) {
      await db.availabilitySlot.update({
        where: { id: found.slotId },
        data: { status: SlotStatus.AVAILABLE },
      });
    }

    return found as AppointmentWithDetails;
  });

  let emailStatus: EmailDeliveryStatus = "not-configured";
  try {
    const result = await sendDoctorCancellationNotification(buildEmailDetails(appointment));
    emailStatus = result.delivered ? "sent" : "not-configured";
  } catch (error) {
    console.error("Doctor cancellation notification email failed", error);
    emailStatus = "failed";
  }

  return { appointment, emailStatus };
}

export async function completeAppointmentByDoctor(
  doctorId: string,
  appointmentId: string,
) {
  const updated = await prisma.appointment.updateMany({
    where: {
      id: appointmentId,
      doctorId,
      status: AppointmentStatus.CONFIRMED,
    },
    data: {
      status: AppointmentStatus.COMPLETED,
    },
  });

  if (updated.count !== 1) {
    throw new BookingError("FORBIDDEN");
  }
}
