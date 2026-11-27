import { useMutation } from '@tanstack/react-query';
import { api, parseDoctorSession, parseMessageResponse } from '@/data/api';
import { useDoctorAuth } from '@/auth/session';
import { validateDoctorRegistration, type DoctorRegistration } from '@/data/logic';

export { validateDoctorRegistration, type DoctorRegistration };

export function useDoctorLogin() {
  const { saveSession } = useDoctorAuth();
  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      api('/api/mobile/auth/login', parseDoctorSession, {
        method: 'POST',
        body: JSON.stringify({
          ...credentials,
          email: credentials.email.trim().toLowerCase(),
        }),
      }),
    onSuccess: saveSession,
  });
}

export function useDoctorRegistration() {
  return useMutation({
    mutationFn: (registration: DoctorRegistration) =>
      api('/api/mobile/auth/register', parseMessageResponse, {
        method: 'POST',
        body: JSON.stringify({
          ...registration,
          email: registration.email.trim().toLowerCase(),
        }),
      }),
  });
}
