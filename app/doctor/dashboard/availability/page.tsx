import { redirect } from "next/navigation";
import {
  SlotStatus,
  type Appointment,
  type AvailabilitySlot,
} from "@prisma/client";
import {
  createAvailabilityAction,
  disableAvailabilityAction,
  generateAvailabilityAction,
} from "@/lib/availability";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  formatDate,
  formatTime,
  todayDateInputValue,
  todayDateUtc,
} from "@/lib/time";
import { StatusMessage } from "@/components/StatusMessage";
import { SubmitButton } from "@/components/SubmitButton";

type AvailabilityPageProps = {
  searchParams: Promise<{ status?: string; error?: string; count?: string }>;
};

type AvailabilityRow = AvailabilitySlot & { appointments: Appointment[] };

export const dynamic = "force-dynamic";

export default async function AvailabilityPage({
  searchParams,
}: AvailabilityPageProps) {
  const session = await auth();
  const doctorId = session?.user?.doctorId;

  if (!doctorId) {
    redirect("/doctor/login");
  }

  const { status, error, count } = await searchParams;
  const today = todayDateUtc();

  const slots: AvailabilityRow[] = await prisma.availabilitySlot.findMany({
    where: {
      doctorId,
      status: { not: SlotStatus.DISABLED },
      date: { gte: today },
    },
    include: { appointments: { where: { status: "CONFIRMED" } } },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
    take: 100,
  });

  const minDate = todayDateInputValue();

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-950">Availability</h1>
        <p className="mt-2 text-slate-700">
          Create individual slots or generate a block of appointment times.
        </p>
      </div>

      <div className="mb-5 grid gap-3">
        <StatusMessage
          message={
            status === "created"
              ? "Availability slot created."
              : status === "generated"
                ? `${count ?? "0"} availability slots generated.`
                : status === "disabled"
                  ? "Availability slot disabled."
                  : undefined
          }
          tone="success"
        />
        <StatusMessage
          message={
            error === "overlap"
              ? "That slot overlaps an existing active slot."
              : error === "past"
                ? "Availability slots cannot be created in the past."
                : error
                  ? "The availability update could not be completed."
                  : undefined
          }
          tone="error"
        />
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <form
          action={createAvailabilityAction}
          className="rounded-lg border border-slate-200 bg-white p-6"
        >
          <h2 className="text-xl font-semibold text-slate-950">
            Create Availability
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <label className="grid gap-1 text-sm font-medium text-slate-800">
              Date
              <input
                type="date"
                name="date"
                min={minDate}
                required
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-slate-800">
              Start
              <input
                type="time"
                name="startTime"
                required
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-slate-800">
              End
              <input
                type="time"
                name="endTime"
                required
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
          </div>
          <div className="mt-5">
            <SubmitButton pendingText="Creating...">Create Slot</SubmitButton>
          </div>
        </form>

        <form
          action={generateAvailabilityAction}
          className="rounded-lg border border-slate-200 bg-white p-6"
        >
          <h2 className="text-xl font-semibold text-slate-950">
            Generate Multiple Slots
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-4">
            <label className="grid gap-1 text-sm font-medium text-slate-800">
              Date
              <input
                type="date"
                name="date"
                min={minDate}
                required
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-slate-800">
              Start
              <input
                type="time"
                name="startTime"
                defaultValue="09:00"
                required
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-slate-800">
              End
              <input
                type="time"
                name="endTime"
                defaultValue="12:00"
                required
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-slate-800">
              Duration
              <input
                type="number"
                name="durationMinutes"
                defaultValue={30}
                min={10}
                max={240}
                step={5}
                required
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
          </div>
          <div className="mt-5">
            <SubmitButton pendingText="Generating...">
              Generate Slots
            </SubmitButton>
          </div>
        </form>
      </section>

      <section className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-950">Upcoming Active Slots</h2>
        {slots.length === 0 ? (
          <p className="mt-5 rounded-md bg-slate-50 p-4 text-slate-700">
            No upcoming active availability slots yet.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 font-semibold">Date</th>
                  <th className="py-3 font-semibold">Time</th>
                  <th className="py-3 font-semibold">Status</th>
                  <th className="py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {slots.map((slot: AvailabilityRow) => (
                  <tr key={slot.id}>
                    <td className="py-4">{formatDate(slot.date)}</td>
                    <td className="py-4">
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </td>
                    <td className="py-4">{slot.status}</td>
                    <td className="py-4">
                      {slot.status === SlotStatus.AVAILABLE ? (
                        <form action={disableAvailabilityAction}>
                          <input type="hidden" name="slotId" value={slot.id} />
                          <SubmitButton pendingText="Disabling..." variant="secondary">
                            Disable
                          </SubmitButton>
                        </form>
                      ) : (
                        <span className="text-slate-500">Booked</span>
                      )}
                    </td>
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
