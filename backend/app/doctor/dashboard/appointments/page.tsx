import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AppointmentStatus,
  type Appointment,
  type AvailabilitySlot,
  type Prisma,
} from "@prisma/client";
import { auth } from "@/lib/auth";
import {
  doctorCancelAppointmentAction,
  doctorCompleteAppointmentAction,
} from "@/lib/appointments";
import { prisma } from "@/lib/db";
import { formatDate, formatTime, isPastSlot, todayDateUtc } from "@/lib/time";
import { StatusMessage } from "@/components/StatusMessage";
import { SubmitButton } from "@/components/SubmitButton";

type AppointmentsPageProps = {
  searchParams: Promise<{
    filter?: string;
    status?: string;
    error?: string;
    page?: string;
  }>;
};

const filters = ["today", "upcoming", "past", "completed", "cancelled"] as const;
const PAGE_SIZE = 25;

type AppointmentRow = Appointment & { slot: AvailabilitySlot };

export const dynamic = "force-dynamic";

export default async function AppointmentsPage({
  searchParams,
}: AppointmentsPageProps) {
  const session = await auth();
  const doctorId = session?.user?.doctorId;

  if (!doctorId) {
    redirect("/doctor/login");
  }

  const { filter = "upcoming", status, error, page = "1" } = await searchParams;
  const activeFilter = filters.includes(filter as (typeof filters)[number])
    ? (filter as (typeof filters)[number])
    : "upcoming";
  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const today = todayDateUtc();

  let where: Prisma.AppointmentWhereInput = { doctorId };
  let orderBy: Prisma.AppointmentOrderByWithRelationInput[] = [
    { slot: { date: "asc" } },
    { slot: { startTime: "asc" } },
  ];

  if (activeFilter === "cancelled") {
    where = { doctorId, status: AppointmentStatus.CANCELLED };
    orderBy = [{ slot: { date: "desc" } }, { slot: { startTime: "desc" } }];
  } else if (activeFilter === "completed") {
    where = { doctorId, status: AppointmentStatus.COMPLETED };
    orderBy = [{ slot: { date: "desc" } }, { slot: { startTime: "desc" } }];
  } else if (activeFilter === "today") {
    where = {
      doctorId,
      status: { not: AppointmentStatus.CANCELLED },
      slot: { date: today },
    };
  } else if (activeFilter === "upcoming") {
    where = {
      doctorId,
      status: AppointmentStatus.CONFIRMED,
      slot: { date: { gte: today } },
    };
  } else if (activeFilter === "past") {
    where = {
      doctorId,
      status: { not: AppointmentStatus.CANCELLED },
      slot: { date: { lte: today } },
    };
    orderBy = [{ slot: { date: "desc" } }, { slot: { startTime: "desc" } }];
  }

  const rows: AppointmentRow[] = await prisma.appointment.findMany({
    where,
    include: { slot: true },
    orderBy,
    take: activeFilter === "upcoming" || activeFilter === "past" ? 200 : PAGE_SIZE + 1,
    skip:
      activeFilter === "upcoming" || activeFilter === "past"
        ? 0
        : (currentPage - 1) * PAGE_SIZE,
  });

  const filtered =
    activeFilter === "upcoming"
      ? rows.filter((a) => !isPastSlot(a.slot.date, a.slot.endTime))
      : activeFilter === "past"
        ? rows.filter((a) => isPastSlot(a.slot.date, a.slot.endTime))
        : rows;

  const isClientPaged = activeFilter === "upcoming" || activeFilter === "past";
  const startIdx = isClientPaged ? (currentPage - 1) * PAGE_SIZE : 0;
  const visible = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const hasNextPage = isClientPaged
    ? startIdx + PAGE_SIZE < filtered.length
    : rows.length > PAGE_SIZE;

  const statusMessage =
    status === "cancelled"
      ? "Appointment cancelled."
      : status === "completed"
        ? "Appointment marked as completed."
        : undefined;

  const errorMessage =
    error === "past-appointment"
      ? "Past appointments cannot be cancelled."
      : error === "cancel-failed"
        ? "The appointment could not be cancelled."
        : error === "complete-failed"
          ? "The appointment could not be marked as completed."
          : undefined;

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-950">Appointments</h1>
        <p className="mt-2 text-slate-700">
          Review appointment details, mark visits completed, or cancel upcoming appointments.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((item) => (
          <Link
            key={item}
            href={`/doctor/dashboard/appointments?filter=${item}`}
            className={`rounded-md border px-3 py-2 text-sm font-semibold capitalize ${
              activeFilter === item
                ? "border-teal-700 bg-teal-700 text-white"
                : "border-slate-300 bg-white text-slate-800 hover:border-teal-700"
            }`}
          >
            {item}
          </Link>
        ))}
      </div>

      <div className="mb-4 grid gap-3">
        <StatusMessage message={statusMessage} tone="success" />
        <StatusMessage message={errorMessage} tone="error" />
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        {visible.length === 0 ? (
          <p className="rounded-md bg-slate-50 p-4 text-slate-700">
            No appointments match this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 font-semibold">Patient</th>
                  <th className="py-3 font-semibold">Contact</th>
                  <th className="py-3 font-semibold">Date</th>
                  <th className="py-3 font-semibold">Time</th>
                  <th className="py-3 font-semibold">Status</th>
                  <th className="py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((appointment: AppointmentRow) => {
                  const past = isPastSlot(
                    appointment.slot.date,
                    appointment.slot.endTime,
                  );

                  return (
                    <tr key={appointment.id} className="align-top">
                      <td className="py-4">
                        <p className="font-medium text-slate-950">
                          {appointment.patientName}
                        </p>
                        {appointment.reason ? (
                          <p className="mt-1 max-w-xs text-slate-600">
                            {appointment.reason}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-4">
                        <p>{appointment.patientEmail}</p>
                        <p className="text-slate-600">{appointment.patientPhone}</p>
                      </td>
                      <td className="py-4">{formatDate(appointment.slot.date)}</td>
                      <td className="py-4">
                        {formatTime(appointment.slot.startTime)} -{" "}
                        {formatTime(appointment.slot.endTime)}
                      </td>
                      <td className="py-4">{appointment.status}</td>
                      <td className="py-4">
                        {appointment.status === AppointmentStatus.CONFIRMED ? (
                          <div className="flex flex-wrap gap-2">
                            <form action={doctorCompleteAppointmentAction}>
                              <input
                                type="hidden"
                                name="appointmentId"
                                value={appointment.id}
                              />
                              <SubmitButton
                                pendingText="Saving..."
                                variant="secondary"
                              >
                                Complete
                              </SubmitButton>
                            </form>
                            {!past ? (
                              <form action={doctorCancelAppointmentAction}>
                                <input
                                  type="hidden"
                                  name="appointmentId"
                                  value={appointment.id}
                                />
                                <SubmitButton
                                  pendingText="Cancelling..."
                                  variant="danger"
                                >
                                  Cancel
                                </SubmitButton>
                              </form>
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-slate-500">No action</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {currentPage > 1 || hasNextPage ? (
          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-sm">
            {currentPage > 1 ? (
              <Link
                href={`/doctor/dashboard/appointments?filter=${activeFilter}&page=${currentPage - 1}`}
                className="rounded-md border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:border-teal-700"
              >
                Previous
              </Link>
            ) : (
              <span />
            )}
            <span className="text-slate-600">Page {currentPage}</span>
            {hasNextPage ? (
              <Link
                href={`/doctor/dashboard/appointments?filter=${activeFilter}&page=${currentPage + 1}`}
                className="rounded-md border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:border-teal-700"
              >
                Next
              </Link>
            ) : (
              <span />
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
}
