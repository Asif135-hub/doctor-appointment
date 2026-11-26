"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { doctorRegistrationSchema } from "@/lib/validations";

export type RegisterFormState = {
  error?: string;
  fieldErrors?: Partial<
    Record<
      | "name"
      | "email"
      | "licenseNumber"
      | "specialization"
      | "phone"
      | "password"
      | "confirmPassword",
      string
    >
  >;
  values?: {
    name: string;
    email: string;
    licenseNumber: string;
    specialization: string;
    phone: string;
  };
};

export async function registerDoctorAction(
  _prevState: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    licenseNumber: String(formData.get("licenseNumber") ?? ""),
    specialization: String(formData.get("specialization") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const values = {
    name: raw.name,
    email: raw.email,
    licenseNumber: raw.licenseNumber,
    specialization: raw.specialization,
    phone: raw.phone,
  };

  const ip = getClientIpFromHeaders(await headers());
  const rate = checkRateLimit(`register:web:${ip}`, {
    limit: 5,
    windowMs: 15 * 60_000,
  });
  if (!rate.allowed) {
    return {
      error: "Too many registration attempts. Please try again later.",
      values,
    };
  }

  const parsed = doctorRegistrationSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: RegisterFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        (key === "name" ||
          key === "email" ||
          key === "licenseNumber" ||
          key === "specialization" ||
          key === "phone" ||
          key === "password" ||
          key === "confirmPassword") &&
        !fieldErrors[key]
      ) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      error: "Please fix the highlighted registration fields.",
      fieldErrors,
      values,
    };
  }

  const data = parsed.data;
  const passwordHash = await bcrypt.hash(data.password, 12);

  try {
    await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        doctor: {
          create: {
            licenseNumber: data.licenseNumber.toUpperCase(),
            specialization: data.specialization,
            phone: data.phone || null,
          },
        },
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        error: "An account with this email or license number already exists.",
        values,
      };
    }

    console.error("Doctor registration failed", error);
    return {
      error: "Registration could not be completed. Please try again.",
      values,
    };
  }

  redirect("/doctor/login?registered=1");
}
