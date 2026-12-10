import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { AppointmentStatus } from "@prisma/client";
import {
  bookAppointment,
  BookingError,
  cancelAppointmentByToken,
} from "@/lib/booking-service";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { bookingSchema, cancellationTokenSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

function revalidateViews(doctorId: string) {
  revalidatePath("/doctors");
  revalidatePath(`/doctors/${doctorId}`);
  revalidatePath("/doctor/dashboard");
  revalidatePath("/doctor/dashboard/appointments");
  revalidatePath("/doctor/dashboard/availability");
}

export async function POST(request: Request) {
  const ip = getClientIpFromHeaders(request.headers);
  const rate = checkRateLimit(`book:mobile:${ip}`, {
    limit: 10,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many booking attempts. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const parsed = bookingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check the booking details and try again." },
      { status: 400 },
    );
  }

  try {
    const { appointment, emailStatus } = await bookAppointment(parsed.data);
    revalidateViews(appointment.doctorId);

    return NextResponse.json(
      {
        id: appointment.id,
        doctorId: appointment.doctorId,
        doctorName: appointment.doctor.user.name,
        patientName: appointment.patientName,
        date: appointment.slot.date.toISOString().slice(0, 10),
        startTime: appointment.slot.startTime.toISOString().slice(11, 16),
        endTime: appointment.slot.endTime.toISOString().slice(11, 16),
        cancellationToken: appointment.cancellationToken,
        status: AppointmentStatus.CONFIRMED,
        emailSent: emailStatus === "sent",
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof BookingError && error.code === "SLOT_NOT_AVAILABLE") {
      return NextResponse.json(
        { error: "That appointment time is no longer available. Please choose another." },
        { status: 409 },
      );
    }
    console.error("Mobile appointment booking failed", error);
    return NextResponse.json(
      { error: "We could not complete the booking. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const payload = await request.json().catch(() => ({}));
  const tokenResult = cancellationTokenSchema.safeParse(payload.cancellationToken);
  if (!tokenResult.success) {
    return NextResponse.json(
      { error: "A valid cancellation token is required." },
      { status: 400 },
    );
  }

  try {
    const { appointment } = await cancelAppointmentByToken(tokenResult.data);
    revalidateViews(appointment.doctorId);
    return NextResponse.json({ id: appointment.id, status: "CANCELLED" });
  } catch (error) {
    if (error instanceof BookingError && error.code === "INVALID_CANCELLATION_TOKEN") {
      return NextResponse.json(
        { error: "Appointment cannot be cancelled. Check its status and time." },
        { status: 409 },
      );
    }
    console.error("Mobile appointment cancellation failed", error);
    return NextResponse.json(
      { error: "We could not cancel the appointment. Please try again." },
      { status: 500 },
    );
  }
}
