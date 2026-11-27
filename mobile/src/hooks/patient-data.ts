import { Alert, Platform, Share } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SQLiteDatabase } from 'expo-sqlite';
import {
  api,
  apiBase,
  parseAppointment,
  parseCancelResponse,
  parseDoctor,
  parseDoctorList,
  parseSlotList,
  type Appointment,
  type Doctor,
} from '@/data/api';
import { getSavedAppointments, markAppointmentCancelled, saveAppointment } from '@/data/local-db';
import {
  formatDoctorShareMessage,
  optimisticallyCancelAppointment,
  validateBookingDetails,
  type BookingDetails,
} from '@/data/logic';

export {
  formatDoctorShareMessage,
  optimisticallyCancelAppointment,
  validateBookingDetails,
  type BookingDetails,
};

export function useDoctorDirectory() {
  return useQuery({
    queryKey: ['doctors'],
    queryFn: () => api('/api/mobile/doctors', parseDoctorList),
  });
}

export function useDoctorProfile(doctorId: string) {
  return useQuery({
    queryKey: ['doctor', doctorId],
    queryFn: () => api(`/api/mobile/doctors/${doctorId}`, parseDoctor),
    enabled: Boolean(doctorId),
  });
}

export function useDoctorAvailability(doctorId: string, date: string) {
  return useQuery({
    queryKey: ['availability', doctorId, date],
    queryFn: () => api(`/api/mobile/doctors/${doctorId}/availability?date=${date}`, parseSlotList),
    enabled: Boolean(doctorId) && /^\d{4}-\d{2}-\d{2}$/.test(date),
  });
}

export function useBookAppointment(db: SQLiteDatabase, details: BookingDetails) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api('/api/mobile/appointments', parseAppointment, {
        method: 'POST',
        body: JSON.stringify(details),
      }),
    onSuccess: async (appointment) => {
      await saveAppointment(db, appointment);
      await queryClient.invalidateQueries({ queryKey: ['availability', details.doctorId] });
      await queryClient.invalidateQueries({ queryKey: ['local-appointments'] });
    },
  });
}

export function useLocalAppointments(db: SQLiteDatabase) {
  return useQuery({
    queryKey: ['local-appointments'],
    queryFn: () => getSavedAppointments(db),
  });
}

export function useCancelAppointment(db: SQLiteDatabase) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (appointment: Appointment) => {
      await api('/api/mobile/appointments', parseCancelResponse, {
        method: 'DELETE',
        body: JSON.stringify({ cancellationToken: appointment.cancellationToken }),
      });
      await markAppointmentCancelled(db, appointment.id);
    },
    onMutate: async (appointment) => {
      await queryClient.cancelQueries({ queryKey: ['local-appointments'] });
      const previous = queryClient.getQueryData<Appointment[]>(['local-appointments']);
      queryClient.setQueryData<Appointment[]>(
        ['local-appointments'],
        optimisticallyCancelAppointment(previous, appointment.id),
      );
      return { previous };
    },
    onError: (_error, _appointment, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['local-appointments'], context.previous);
      }
    },
    onSettled: (_data, _error, appointment) => {
      void queryClient.invalidateQueries({ queryKey: ['local-appointments'] });
      void queryClient.invalidateQueries({ queryKey: ['availability', appointment.doctorId] });
    },
  });
}

export async function shareDoctorProfile(doctor: Doctor) {
  const { url, message } = formatDoctorShareMessage(doctor, apiBase);
  try {
    if (Platform.OS === 'web') {
      if (navigator.share) await navigator.share({ title: doctor.name, text: message, url });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        Alert.alert('Profile copied', 'The doctor profile details are on your clipboard.');
      } else Alert.alert('Share unavailable', message);
    } else await Share.share({ title: doctor.name, message });
  } catch {
    // The user closed the native share sheet.
  }
}
