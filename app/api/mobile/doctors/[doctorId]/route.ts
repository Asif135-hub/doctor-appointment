import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ doctorId: string }> }) {
  const { doctorId } = await params;
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { id: true, specialization: true, description: true, phone: true, user: { select: { name: true } } },
  });
  if (!doctor) return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
  return NextResponse.json({ id: doctor.id, name: doctor.user.name, specialization: doctor.specialization, description: doctor.description, phone: doctor.phone });
}
