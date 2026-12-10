import { decode } from "next-auth/jwt";
import { prisma } from "@/lib/db";

const MOBILE_SESSION_SALT = "carely-mobile-session";

export async function createMobileSession(userId: string, doctorId: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured.");
  const { encode } = await import("next-auth/jwt");
  return encode({
    token: { sub: userId, doctorId },
    secret,
    salt: MOBILE_SESSION_SALT,
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getMobileDoctor(request: Request) {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  const secret = process.env.AUTH_SECRET;
  if (!match || !secret) return null;

  try {
    const token = await decode({ token: match[1], secret, salt: MOBILE_SESSION_SALT });
    if (typeof token?.sub !== "string" || typeof token.doctorId !== "string") return null;
    return await prisma.doctor.findFirst({
      where: { id: token.doctorId, userId: token.sub },
      include: { user: true },
    });
  } catch {
    return null;
  }
}
