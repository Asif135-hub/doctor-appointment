import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { doctorRegistrationSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIpFromHeaders(request.headers);
  const rate = checkRateLimit(`register:mobile:${ip}`, {
    limit: 5,
    windowMs: 15 * 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const parsed = doctorRegistrationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check the registration details." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  try {
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: await bcrypt.hash(data.password, 12),
        doctor: {
          create: {
            licenseNumber: data.licenseNumber.toUpperCase(),
            specialization: data.specialization,
            phone: data.phone || null,
          },
        },
      },
      include: { doctor: true },
    });

    return NextResponse.json(
      {
        message: "Account created. Sign in to continue.",
        doctor: {
          id: user.doctor!.id,
          name: user.name,
          email: user.email,
          specialization: user.doctor!.specialization,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "An account with this email or license number already exists." },
        { status: 409 },
      );
    }
    console.error("Mobile doctor registration failed", error);
    return NextResponse.json(
      { error: "Registration could not be completed. Please try again." },
      { status: 500 },
    );
  }
}
