import { NextResponse } from "next/server";
import { getMobileDoctor } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const doctor = await getMobileDoctor(request);
  if (!doctor) return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
  return NextResponse.json({ doctor: { id: doctor.id, name: doctor.user.name, email: doctor.user.email, specialization: doctor.specialization } });
}
