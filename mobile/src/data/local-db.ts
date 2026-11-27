import type { SQLiteDatabase } from 'expo-sqlite';
import type { Appointment } from '@/data/api';

export async function initializeLocalDatabase(db: SQLiteDatabase) {
  await db.execAsync(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY NOT NULL,
      doctorId TEXT NOT NULL,
      doctorName TEXT NOT NULL,
      patientName TEXT NOT NULL,
      date TEXT NOT NULL,
      startTime TEXT NOT NULL,
      endTime TEXT NOT NULL,
      cancellationToken TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'CONFIRMED'
    );`);
}

export function getSavedAppointments(db: SQLiteDatabase) {
  return db.getAllAsync<Appointment>('SELECT * FROM appointments ORDER BY date ASC, startTime ASC');
}

export function saveAppointment(db: SQLiteDatabase, appointment: Appointment) {
  return db.runAsync(
    'INSERT OR REPLACE INTO appointments (id, doctorId, doctorName, patientName, date, startTime, endTime, cancellationToken, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    appointment.id, appointment.doctorId, appointment.doctorName, appointment.patientName,
    appointment.date, appointment.startTime, appointment.endTime, appointment.cancellationToken, appointment.status,
  );
}

export function markAppointmentCancelled(db: SQLiteDatabase, appointmentId: string) {
  return db.runAsync('UPDATE appointments SET status = ? WHERE id = ?', 'CANCELLED', appointmentId);
}
