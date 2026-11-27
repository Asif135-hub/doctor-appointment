import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createMobileSession } from "@/lib/mobile-auth";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { doctorLoginSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIpFromHeaders(request.headers);
  const ipRate = checkRateLimit(`login:mobile:ip:${ip}`, {
    limit: 20,
    windowMs: 15 * 60_000,
  });
  if (!ipRate.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(ipRate.retryAfterSeconds) } },
    );
  }

  const parsed = doctorLoginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const emailRate = checkRateLimit(`login:mobile:email:${parsed.data.email}`, {
    limit: 10,
    windowMs: 15 * 60_000,
  });
  if (!emailRate.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(emailRate.retryAfterSeconds) } },
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    include: { doctor: true },
  });
  if (!user?.doctor || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  try {
    const accessToken = await createMobileSession(user.id, user.doctor.id);
    return NextResponse.json({
      accessToken,
      doctor: {
        id: user.doctor.id,
        name: user.name,
        email: user.email,
        specialization: user.doctor.specialization,
      },
    });
  } catch (error) {
    console.error("Mobile doctor login failed", error);
    return NextResponse.json({ error: "Sign in is temporarily unavailable." }, { status: 500 });
  }
}
