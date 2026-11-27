import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { dateFromInput, isPastSlot, isValidDateInput } from "@/lib/time";

export const dynamic = "force-dynamic";

type AvailableSlot = { id: string; date: Date; startTime: Date; endTime: Date };

export async function GET(
  request: Request,
  { params }: { params: Promise<{ doctorId: string }> },
) {
  const { doctorId } = await params;
  const date = new URL(request.url).searchParams.get("date");
  if (!isValidDateInput(date)) {
    return NextResponse.json(
      { error: "Provide a valid date as YYYY-MM-DD." },
      { status: 400 },
    );
  }

  const slots = (await prisma.availabilitySlot.findMany({
    where: {
      doctorId,
      status: "AVAILABLE",
      date: dateFromInput(date),
    },
    orderBy: { startTime: "asc" },
    select: { id: true, date: true, startTime: true, endTime: true },
  })) as AvailableSlot[];

  const bookable = slots.filter((slot) => !isPastSlot(slot.date, slot.startTime));

  return NextResponse.json(
    bookable.map((slot) => ({
      id: slot.id,
      date: slot.date.toISOString().slice(0, 10),
      startTime: slot.startTime.toISOString().slice(11, 16),
      endTime: slot.endTime.toISOString().slice(11, 16),
    })),
  );
}
