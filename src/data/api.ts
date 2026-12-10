import { QueryClient } from '@tanstack/react-query';

export const apiBase = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '');
export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });
let mobileAccessToken: string | null = null;

export function setMobileAccessToken(token: string | null) {
  mobileAccessToken = token;
}

export type Doctor = {
  id: string;
  name: string;
  specialization: string;
  description: string | null;
  phone: string | null;
  availableSlots?: number;
};

export type Slot = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
};

export type Appointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  patientName: string;
  date: string;
  startTime: string;
  endTime: string;
  cancellationToken: string;
  status: string;
  emailSent?: boolean;
};

export type DoctorAccount = {
  id: string;
  name: string;
  email: string;
  specialization: string;
};

export type DoctorSession = {
  accessToken: string;
  doctor: DoctorAccount;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== 'string') {
    throw new Error(`Unexpected response format: expected string for "${key}".`);
  }
  return value;
}

function readNullableString(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') {
    throw new Error(`Unexpected response format: expected string or null for "${key}".`);
  }
  return value;
}

export function parseDoctor(value: unknown): Doctor {
  if (!isRecord(value)) throw new Error('Unexpected doctor response format.');
  const availableSlots = value.availableSlots;
  return {
    id: readString(value, 'id'),
    name: readString(value, 'name'),
    specialization: readString(value, 'specialization'),
    description: readNullableString(value, 'description'),
    phone: readNullableString(value, 'phone'),
    ...(typeof availableSlots === 'number' ? { availableSlots } : {}),
  };
}

export function parseDoctorList(value: unknown): Doctor[] {
  if (!Array.isArray(value)) throw new Error('Unexpected doctor list response format.');
  return value.map(parseDoctor);
}

export function parseSlot(value: unknown): Slot {
  if (!isRecord(value)) throw new Error('Unexpected slot response format.');
  return {
    id: readString(value, 'id'),
    date: readString(value, 'date'),
    startTime: readString(value, 'startTime'),
    endTime: readString(value, 'endTime'),
  };
}

export function parseSlotList(value: unknown): Slot[] {
  if (!Array.isArray(value)) throw new Error('Unexpected availability response format.');
  return value.map(parseSlot);
}

export function parseAppointment(value: unknown): Appointment {
  if (!isRecord(value)) throw new Error('Unexpected appointment response format.');
  const emailSent = value.emailSent;
  return {
    id: readString(value, 'id'),
    doctorId: readString(value, 'doctorId'),
    doctorName: readString(value, 'doctorName'),
    patientName: readString(value, 'patientName'),
    date: readString(value, 'date'),
    startTime: readString(value, 'startTime'),
    endTime: readString(value, 'endTime'),
    cancellationToken: readString(value, 'cancellationToken'),
    status: readString(value, 'status'),
    ...(typeof emailSent === 'boolean' ? { emailSent } : {}),
  };
}

export function parseDoctorAccount(value: unknown): DoctorAccount {
  if (!isRecord(value)) throw new Error('Unexpected doctor account format.');
  return {
    id: readString(value, 'id'),
    name: readString(value, 'name'),
    email: readString(value, 'email'),
    specialization: readString(value, 'specialization'),
  };
}

export function parseDoctorSession(value: unknown): DoctorSession {
  if (!isRecord(value)) throw new Error('Unexpected session format.');
  return {
    accessToken: readString(value, 'accessToken'),
    doctor: parseDoctorAccount(value.doctor),
  };
}

export function parseDoctorMeResponse(value: unknown): { doctor: DoctorAccount } {
  if (!isRecord(value)) throw new Error('Unexpected profile response format.');
  return { doctor: parseDoctorAccount(value.doctor) };
}

export function parseMessageResponse(value: unknown): { message: string } {
  if (!isRecord(value)) throw new Error('Unexpected response format.');
  return { message: readString(value, 'message') };
}

export function parseCancelResponse(value: unknown): { id: string; status: string } {
  if (!isRecord(value)) throw new Error('Unexpected cancellation response format.');
  return {
    id: readString(value, 'id'),
    status: readString(value, 'status'),
  };
}

export async function api<T>(
  path: string,
  parse: (value: unknown) => T,
  init?: RequestInit,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(mobileAccessToken ? { Authorization: `Bearer ${mobileAccessToken}` } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error('Cannot connect to the clinic server. Check your API URL and connection.');
  }

  const body: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      isRecord(body) && typeof body.error === 'string'
        ? body.error
        : 'Something went wrong. Please try again.';
    throw new Error(message);
  }

  return parse(body);
}
