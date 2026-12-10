import Link from "next/link";
import type { AvailabilitySlot, Doctor, User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isPastSlot, todayDateUtc } from "@/lib/time";
import { PublicNav } from "@/components/public/PublicNav";

type DoctorListItem = Doctor & {
  user: User;
  availabilitySlots: Pick<AvailabilitySlot, "id" | "date" | "startTime">[];
};

type DoctorsPageProps = {
  searchParams: Promise<{ q?: string; specialization?: string }>;
};

export const dynamic = "force-dynamic";

export default async function DoctorsPage({ searchParams }: DoctorsPageProps) {
  const { q = "", specialization = "" } = await searchParams;
  const query = q.trim();
  const selectedSpec = specialization.trim();
  const today = todayDateUtc();

  const [doctors, allSpecs]: [DoctorListItem[], { specialization: string }[]] =
    await Promise.all([
      prisma.doctor.findMany({
        where: {
          ...(selectedSpec ? { specialization: selectedSpec } : {}),
          ...(query
            ? {
                OR: [
                  { user: { name: { contains: query } } },
                  { specialization: { contains: query } },
                  { description: { contains: query } },
                ],
              }
            : {}),
        },
        include: {
          user: true,
          availabilitySlots: {
            where: {
              status: "AVAILABLE",
              date: { gte: today },
            },
            select: { id: true, date: true, startTime: true },
          },
        },
        orderBy: { user: { name: "asc" } },
      }),
      prisma.doctor.findMany({
        distinct: ["specialization"],
        select: { specialization: true },
        orderBy: { specialization: "asc" },
      }),
    ]);

  return (
    <>
      <PublicNav />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-950">Find a Doctor</h1>
          <p className="mt-2 text-slate-700">
            Choose a doctor and view their available appointment slots.
          </p>
        </div>

        <form className="mb-8 flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
          <label className="grid flex-1 gap-1 text-sm font-medium text-slate-800 sm:min-w-[220px]">
            Search
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Doctor name or keyword"
              className="rounded-md border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-800 sm:min-w-[200px]">
            Specialization
            <select
              name="specialization"
              defaultValue={selectedSpec}
              className="rounded-md border border-slate-300 bg-white px-3 py-2"
            >
              <option value="">All specializations</option>
              {allSpecs.map((item) => (
                <option key={item.specialization} value={item.specialization}>
                  {item.specialization}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Filter
          </button>
          {query || selectedSpec ? (
            <Link
              href="/doctors"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-teal-700"
            >
              Reset
            </Link>
          ) : null}
        </form>

        {doctors.length === 0 ? (
          <p className="rounded-md border border-slate-200 bg-white p-6 text-slate-700">
            {query || selectedSpec
              ? "No doctors match your search criteria."
              : "No doctors are available yet."}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor: DoctorListItem) => {
              const upcomingCount = doctor.availabilitySlots.filter(
                (slot: Pick<AvailabilitySlot, "id" | "date" | "startTime">) =>
                  !isPastSlot(slot.date, slot.startTime),
              ).length;

              return (
                <article
                  key={doctor.id}
                  className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h2 className="text-xl font-semibold text-slate-950">
                    {doctor.user.name}
                  </h2>
                  <p className="mt-1 font-medium text-teal-800">
                    {doctor.specialization}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-700">
                    {doctor.description ??
                      "Appointment availability is open for booking."}
                  </p>
                  <p className="mt-4 text-sm text-slate-600">
                    {upcomingCount} available {upcomingCount === 1 ? "slot" : "slots"}
                  </p>
                  <Link
                    href={`/doctors/${doctor.id}`}
                    className="mt-5 inline-flex rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    View Availability
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
