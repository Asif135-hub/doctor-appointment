import Link from "next/link";
import { notFound } from "next/navigation";
import { SlotStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatDate, formatTime, isPastSlot } from "@/lib/time";
import { PublicNav } from "@/components/public/PublicNav";
import { BookingForm } from "@/components/public/BookingForm";

type BookPageProps = {
  searchParams: Promise<{ slotId?: string }>;
};

export const dynamic = "force-dynamic";

export default async function BookPage({ searchParams }: BookPageProps) {
  const { slotId } = await searchParams;

  if (!slotId) {
    notFound();
  }

  const slot = await prisma.availabilitySlot.findUnique({
    where: { id: slotId },
    include: { doctor: { include: { user: true } } },
  });

  if (!slot) {
    notFound();
  }

  const isBookable =
    slot.status === SlotStatus.AVAILABLE &&
    !isPastSlot(slot.date, slot.startTime);

  return (
    <>
      <PublicNav />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link
          href={`/doctors/${slot.doctorId}`}
          className="text-sm font-medium text-teal-800"
        >
          Back to availability
        </Link>
        <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <aside className="rounded-lg border border-slate-200 bg-white p-6">
            <h1 className="text-2xl font-semibold text-slate-950">
              Confirm Appointment
            </h1>
            <dl className="mt-5 grid gap-3 text-sm">
              <div>
                <dt className="font-medium text-slate-500">Doctor</dt>
                <dd className="text-slate-950">{slot.doctor.user.name}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Specialization</dt>
                <dd className="text-slate-950">{slot.doctor.specialization}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Date</dt>
                <dd className="text-slate-950">{formatDate(slot.date)}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Time</dt>
                <dd className="text-slate-950">
                  {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Status</dt>
                <dd className="text-slate-950">
                  {isBookable ? "AVAILABLE" : "UNAVAILABLE"}
                </dd>
              </div>
            </dl>
          </aside>

          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold text-slate-950">
              Your Information
            </h2>
            {isBookable ? (
              <BookingForm doctorId={slot.doctorId} slotId={slot.id} />
            ) : (
              <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p>
                  This appointment slot is no longer available for booking.
                </p>
                <Link
                  href={`/doctors/${slot.doctorId}`}
                  className="mt-4 inline-flex rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Choose Another Time
                </Link>
              </div>
            )}
          </section>
        </section>
      </main>
    </>
  );
}
