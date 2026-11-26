import Link from "next/link";
import { AppointmentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { patientCancelAppointmentAction } from "@/lib/appointments";
import { formatDate, formatTime, isPastSlot } from "@/lib/time";
import { PublicNav } from "@/components/public/PublicNav";
import { SubmitButton } from "@/components/SubmitButton";

type CancelPageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ result?: string }>;
};

export const dynamic = "force-dynamic";

export default async function CancelPage({
  params,
  searchParams,
}: CancelPageProps) {
  const { token } = await params;
  const { result } = await searchParams;
  const appointment = await prisma.appointment.findUnique({
    where: { cancellationToken: token },
    include: { slot: true, doctor: { include: { user: true } } },
  });

  if (result === "cancelled") {
    return (
      <>
        <PublicNav />
        <main className="mx-auto max-w-2xl px-6 py-16">
          <section className="rounded-lg border border-emerald-200 bg-white p-8">
            <h1 className="text-3xl font-semibold text-slate-950">
              Appointment Cancelled
            </h1>
            <p className="mt-4 text-slate-700">
              Your appointment has been cancelled successfully.
            </p>
            <Link
              href="/doctors"
              className="mt-8 inline-flex rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Find a Doctor
            </Link>
          </section>
        </main>
      </>
    );
  }

  if (!appointment || result === "invalid") {
    return (
      <>
        <PublicNav />
        <main className="mx-auto max-w-2xl px-6 py-16">
          <section className="rounded-lg border border-rose-200 bg-white p-8">
            <h1 className="text-3xl font-semibold text-slate-950">
              Invalid or expired cancellation link.
            </h1>
            <p className="mt-4 text-slate-700">
              Please contact the clinic if you need help with your appointment.
            </p>
          </section>
        </main>
      </>
    );
  }

  const alreadyInactive = appointment.status !== AppointmentStatus.CONFIRMED;
  const alreadyPassed = isPastSlot(appointment.slot.date, appointment.slot.startTime);

  if (alreadyInactive || alreadyPassed) {
    return (
      <>
        <PublicNav />
        <main className="mx-auto max-w-2xl px-6 py-16">
          <section className="rounded-lg border border-slate-200 bg-white p-8">
            <h1 className="text-3xl font-semibold text-slate-950">
              {appointment.status === AppointmentStatus.CANCELLED
                ? "This appointment is already cancelled."
                : appointment.status === AppointmentStatus.COMPLETED
                  ? "This appointment has already been completed."
                  : "This appointment can no longer be cancelled."}
            </h1>
            <p className="mt-4 text-slate-700">
              {alreadyPassed && !alreadyInactive
                ? "The scheduled appointment time has already started or passed."
                : "No further action is needed."}
            </p>
            <Link
              href="/doctors"
              className="mt-8 inline-flex rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Find a Doctor
            </Link>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <PublicNav />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <section className="rounded-lg border border-slate-200 bg-white p-8">
          <h1 className="text-3xl font-semibold text-slate-950">
            Cancel Appointment?
          </h1>
          <dl className="mt-6 grid gap-3 text-sm">
            <div>
              <dt className="font-medium text-slate-500">Doctor</dt>
              <dd>{appointment.doctor.user.name}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Date</dt>
              <dd>{formatDate(appointment.slot.date)}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Time</dt>
              <dd>
                {formatTime(appointment.slot.startTime)} -{" "}
                {formatTime(appointment.slot.endTime)}
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold hover:border-teal-700"
            >
              Keep Appointment
            </Link>
            <form action={patientCancelAppointmentAction}>
              <input type="hidden" name="token" value={token} />
              <SubmitButton pendingText="Cancelling..." variant="danger">
                Cancel Appointment
              </SubmitButton>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}
