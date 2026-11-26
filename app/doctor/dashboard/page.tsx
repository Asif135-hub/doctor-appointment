import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AppointmentStatus,
  SlotStatus,
  type Appointment,
  type AvailabilitySlot,
} from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatTime, isPastSlot, todayDateUtc } from "@/lib/time";

type DashboardAppointment = Appointment & { slot: AvailabilitySlot };

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  const doctorId = session?.user?.doctorId;

  if (!doctorId) {
    redirect("/doctor/login");
  }

  const today = todayDateUtc();

  const [doctor, todayAppointments, upcomingConfirmed, futureAvailableSlots] =
    await Promise.all([
      prisma.doctor.findUnique({
        where: { id: doctorId },
        select: { id: true, user: { select: { name: true } } },
      }),
      prisma.appointment.findMany({
        where: {
          doctorId,
          status: AppointmentStatus.CONFIRMED,
          slot: { date: today },
        },
        include: { slot: true },
        orderBy: { slot: { startTime: "asc" } },
      }),
      prisma.appointment.findMany({
        where: {
          doctorId,
          status: AppointmentStatus.CONFIRMED,
          slot: { date: { gte: today } },
        },
        select: {
          id: true,
          slot: { select: { date: true, startTime: true } },
        },
      }),
      prisma.availabilitySlot.findMany({
        where: {
          doctorId,
          status: SlotStatus.AVAILABLE,
          date: { gte: today },
        },
        select: { id: true, date: true, startTime: true },
      }),
    ]);

  if (!doctor) {
    redirect("/doctor/login");
  }

  const upcomingCount = upcomingConfirmed.filter(
    (appointment: { slot: { date: Date; startTime: Date } }) =>
      !isPastSlot(appointment.slot.date, appointment.slot.startTime),
  ).length;
  const availableSlotsCount = futureAvailableSlots.filter(
    (slot: { date: Date; startTime: Date }) =>
      !isPastSlot(slot.date, slot.startTime),
  ).length;

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
          Doctor Dashboard
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">
          Good day, {doctor.user.name}
        </h1>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Today's Appointments", todayAppointments.length],
          ["Upcoming", upcomingCount],
          ["Available Slots", availableSlotsCount],
        ].map(([label, value]) => (
          <article
            key={label}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-600">{label}</p>
            <p className="mt-3 text-4xl font-semibold text-slate-950">{value}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-950">
            Today&apos;s Appointments
          </h2>
          <Link
            href="/doctor/dashboard/appointments"
            className="text-sm font-semibold text-teal-800"
          >
            View all
          </Link>
        </div>
        {todayAppointments.length === 0 ? (
          <p className="mt-5 rounded-md bg-slate-50 p-4 text-slate-700">
            No appointments today.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 font-semibold">Patient</th>
                  <th className="py-3 font-semibold">Date</th>
                  <th className="py-3 font-semibold">Time</th>
                  <th className="py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todayAppointments.map((appointment: DashboardAppointment) => (
                  <tr key={appointment.id}>
                    <td className="py-3">{appointment.patientName}</td>
                    <td className="py-3">{formatDate(appointment.slot.date)}</td>
                    <td className="py-3">
                      {formatTime(appointment.slot.startTime)} -{" "}
                      {formatTime(appointment.slot.endTime)}
                    </td>
                    <td className="py-3">{appointment.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
