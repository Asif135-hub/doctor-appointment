import type { Appointment, Doctor } from './api';

export type BookingDetails = {
  doctorId: string;
  slotId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  reason: string;
};

export type DoctorRegistration = {
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  specialization: string;
  password: string;
  confirmPassword: string;
};

export function validateBookingDetails(value: BookingDetails) {
  return value.patientName.trim().length >= 2
    && /^\S+@\S+\.\S+$/.test(value.patientEmail.trim())
    && value.patientPhone.trim().length >= 6;
}

export function optimisticallyCancelAppointment(
  appointments: Appointment[] | undefined,
  appointmentId: string,
): Appointment[] {
  return (appointments ?? []).map((item) =>
    item.id === appointmentId ? { ...item, status: 'CANCELLED' } : item,
  );
}

export function formatDoctorShareMessage(doctor: Doctor, baseUrl: string) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const url = `${cleanBase}/doctors/${doctor.id}`;
  return {
    url,
    message: `${doctor.name} · ${doctor.specialization}\n${doctor.description || ''}\n${url}`,
  };
}

export function validateDoctorRegistration(registration: DoctorRegistration): string | null {
  if (registration.name.trim().length < 2) return 'Enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(registration.email.trim())) return 'Enter a valid email address.';
  if (registration.licenseNumber.trim().length < 4) return 'Enter a valid medical license number.';
  if (registration.specialization.trim().length < 2) return 'Enter your specialization.';
  if (registration.password.length < 8) return 'Password must be at least 8 characters.';
  if (registration.password !== registration.confirmPassword) return 'Passwords do not match.';
  return null;
}
