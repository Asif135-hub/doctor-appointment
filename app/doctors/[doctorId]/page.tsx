import Link from "next/link";
import { notFound } from "next/navigation";
import type { AvailabilitySlot, Doctor, User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { PublicNav } from "@/components/public/PublicNav";
import {
  dateFromInput,
  formatDate,
  formatTime,
  isPastSlot,
  isValidDateInput,
  todayDateInputValue,
} from "@/lib/time";

type DoctorPageProps = {
  params: Promise<{ doctorId: string }>;
  searchParams: Promise<{ date?: string }>;
};

type DoctorDetails = Doctor & {
  user: User;
  availabilitySlots: AvailabilitySlot[];
};

export const dynamic = "force-dynamic";

export default async function DoctorPage({
  params,
  searchParams,
}: DoctorPageProps) {
  const { doctorId } = await params;
  const { date } = await searchParams;
  const today = todayDateInputValue();
  const selectedDate = isValidDateInput(date) ? date : today;
  const selectedDateObj = dateFromInput(selectedDate);

  const doctor: DoctorDetails | null = await prisma.doctor.findUnique({
    where: { id: doctorId },
    include: {
      user: true,
      availabilitySlots: {
        where: {
          date: selectedDateObj,
          status: "AVAILABLE",
        },
        orderBy: { startTime: "asc" },
      },
    },
  });

  if (!doctor) {
    notFound();
  }

  const bookableSlots = doctor.availabilitySlots.filter(
    (slot: AvailabilitySlot) => !isPastSlot(slot.date, slot.startTime),
  );

  return (
    <>
      <PublicNav />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link href="/doctors" className="text-sm font-medium text-teal-800">
          Back to doctors
        </Link>
        <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
          <h1 className="text-3xl font-semibold text-slate-950">
            {doctor.user.name}
          </h1>
          <p className="mt-1 text-lg font-medium text-teal-800">
            {doctor.specialization}
          </p>
          {doctor.description ? (
            <p className="mt-4 max-w-3xl leading-7 text-slate-700">
              {doctor.description}
            </p>
          ) : null}
        </section>

        <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-slate-950">
            Available appointments
          </h2>
          <form className="mt-4 flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-sm font-medium text-slate-800">
              Select a date
              <input
                type="date"
                name="date"
                min={today}
                defaultValue={selectedDate}
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <button className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold hover:border-teal-700">
              Check date
            </button>
          </form>

          <div className="mt-6">
            <p className="mb-3 text-sm font-medium text-slate-700">
              {formatDate(selectedDateObj)}
            </p>
            {bookableSlots.length === 0 ? (
              <p className="rounded-md border border-slate-200 bg-slate-50 p-4 text-slate-700">
                No available appointments for this date. Try another date.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {bookableSlots.map((slot: AvailabilitySlot) => (
                  <Link
                    key={slot.id}
                    href={`/book?slotId=${slot.id}`}
                    className="rounded-md border border-slate-200 p-4 transition hover:border-teal-700 hover:bg-teal-50"
                  >
                    <span className="font-semibold text-slate-950">
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </span>
                    <span className="mt-1 block text-sm text-emerald-700">
                      Available
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
