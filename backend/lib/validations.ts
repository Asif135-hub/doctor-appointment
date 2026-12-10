import { z } from "zod";

const CLOCK_TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const phoneSchema = z
  .string()
  .trim()
  .min(6, "Enter a valid phone number.")
  .max(30, "Phone number is too long.")
  .regex(/^[+()\d\s.-]+$/, "Enter a valid phone number.");

export const bookingSchema = z.object({
  doctorId: z.string().min(1),
  slotId: z.string().min(1),
  patientName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  patientEmail: z.string().trim().email("Enter a valid email address.").max(254),
  patientPhone: phoneSchema,
  reason: z.string().trim().max(500, "Reason must be 500 characters or fewer.").optional().or(z.literal("")),
});

export const doctorLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const doctorRegistrationSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
    email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254),
    licenseNumber: z
      .string()
      .trim()
      .min(4, "License number must be at least 4 characters.")
      .max(80)
      .regex(/^[A-Za-z0-9./-]+$/, "Use letters, numbers, dots, slashes, or hyphens."),
    specialization: z.string().trim().min(2, "Specialization is required.").max(120),
    phone: phoneSchema.optional().or(z.literal("")),
    password: z.string().min(8, "Password must be at least 8 characters.").max(128),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const availabilitySlotSchema = z.object({
  date: z.string().date("Enter a valid date."),
  startTime: z.string().regex(CLOCK_TIME_REGEX, "Enter a valid start time (HH:MM)."),
  endTime: z.string().regex(CLOCK_TIME_REGEX, "Enter a valid end time (HH:MM)."),
});

export const bulkAvailabilitySchema = availabilitySlotSchema.extend({
  durationMinutes: z.coerce.number().int().min(10).max(240),
});

export const doctorProfileSchema = z.object({
  specialization: z.string().trim().min(2, "Specialization must be at least 2 characters.").max(120),
  phone: phoneSchema.optional().or(z.literal("")),
  description: z.string().trim().max(1000, "Description must be 1000 characters or fewer.").optional().or(z.literal("")),
});

export const cancellationTokenSchema = z
  .string()
  .min(32)
  .max(256)
  .regex(/^[A-Za-z0-9_-]+$/);

export function sanitizeCallbackUrl(
  raw: string | null | undefined,
  fallback = "/doctor/dashboard",
) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return fallback;
  }
  return raw;
}
