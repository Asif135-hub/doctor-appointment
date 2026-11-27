import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isPastSlot, todayDateUtc } from "@/lib/time";

export const dynamic = "force-dynamic";

type DirectoryDoctor = {
  id: string;
  specialization: string;
  description: string | null;
  phone: string | null;
  user: { name: string };
  availabilitySlots: { id: string; date: Date; startTime: Date }[];
};

export async function GET() {
  const today = todayDateUtc();

  const doctors = (await prisma.doctor.findMany({
    orderBy: { user: { name: "asc" } },
    select: {
      id: true,
      specialization: true,
      description: true,
      phone: true,
      user: { select: { name: true } },
      availabilitySlots: {
        where: { status: "AVAILABLE", date: { gte: today } },
        select: { id: true, date: true, startTime: true },
      },
    },
  })) as DirectoryDoctor[];

  return NextResponse.json(
    doctors.map((doctor) => ({
      id: doctor.id,
      name: doctor.user.name,
      specialization: doctor.specialization,
      description: doctor.description,
      phone: doctor.phone,
      availableSlots: doctor.availabilitySlots.filter(
        (slot) => !isPastSlot(slot.date, slot.startTime),
      ).length,
    })),
  );
}
