import Link from "next/link";
import { notFound } from "next/navigation";
import { verifyConfirmationProof } from "@/lib/booking-service";
import { prisma } from "@/lib/db";
import { formatDate, formatTime } from "@/lib/time";
import { PublicNav } from "@/components/public/PublicNav";

type ConfirmationPageProps = {
  searchParams: Promise<{ appointmentId?: string; proof?: string; email?: string }>;
};

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({
  searchParams,
}: ConfirmationPageProps) {
  const { appointmentId, proof, email } = await searchParams;

  if (!appointmentId || !verifyConfirmationProof(appointmentId, proof)) {
    notFound();
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { slot: true, doctor: { include: { user: true } } },
  });

  if (!appointment) {
    notFound();
  }

  const cancelHref = `/cancel/${appointment.cancellationToken}`;

  return (
    <>
      <PublicNav />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <section className="rounded-lg border border-emerald-200 bg-white p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Appointment Confirmed
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-950">
            Your appointment has been booked successfully.
          </h1>
          {email === "sent" ? (
            <p className="mt-4 text-slate-700">
              A confirmation email has been sent to {appointment.patientEmail}.
            </p>
          ) : (
            <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Your appointment is confirmed, but the confirmation email could not be sent. Please save the details and cancellation link below.
            </p>
          )}
          <dl className="mt-6 grid gap-3 text-sm">
            <div>
              <dt className="font-medium text-slate-500">Doctor</dt>
              <dd className="text-slate-950">{appointment.doctor.user.name}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Date</dt>
              <dd className="text-slate-950">{formatDate(appointment.slot.date)}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Time</dt>
              <dd className="text-slate-950">
                {formatTime(appointment.slot.startTime)} -{" "}
                {formatTime(appointment.slot.endTime)}
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/doctors"
              className="inline-flex rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Book Another Appointment
            </Link>
            <Link
              href={cancelHref}
              className="inline-flex rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:border-rose-700 hover:text-rose-700"
            >
              Manage / Cancel Appointment
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
