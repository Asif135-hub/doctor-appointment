import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseAppointment,
  parseCancelResponse,
  parseDoctor,
  parseDoctorList,
  parseDoctorSession,
  parseSlotList,
} from '../src/data/api.ts';
import {
  formatDoctorShareMessage,
  optimisticallyCancelAppointment,
  validateBookingDetails,
  validateDoctorRegistration,
} from '../src/data/logic.ts';

// Feature 01: Doctor directory
test('Feature 01 - parseDoctorList parses live directory payload and rejects invalid input', () => {
  const doctors = parseDoctorList([
    {
      id: 'doc_1',
      name: 'Dr. Ahmed',
      specialization: 'Cardiologist',
      description: 'Heart care',
      phone: '+31 20 123 4567',
      availableSlots: 4,
    },
  ]);
  assert.equal(doctors.length, 1);
  assert.equal(doctors[0].name, 'Dr. Ahmed');
  assert.equal(doctors[0].availableSlots, 4);
  assert.throws(() => parseDoctorList({ invalid: true }));
});

// Feature 02: Doctor profile & availability
test('Feature 02 - parseDoctor and parseSlotList parse profile and open time slots', () => {
  const doctor = parseDoctor({
    id: 'doc_2',
    name: 'Dr. Sarah',
    specialization: 'General Practitioner',
    description: null,
    phone: null,
  });
  assert.equal(doctor.id, 'doc_2');
  assert.equal(doctor.description, null);

  const slots = parseSlotList([
    { id: 'slot_1', date: '2026-11-30', startTime: '09:00', endTime: '09:30' },
  ]);
  assert.equal(slots.length, 1);
  assert.equal(slots[0].startTime, '09:00');
});

// Feature 03: Book appointment
test('Feature 03 - validateBookingDetails and parseAppointment enforce booking acceptance criteria', () => {
  assert.equal(
    validateBookingDetails({
      doctorId: 'doc_1',
      slotId: 'slot_1',
      patientName: 'Jane Doe',
      patientEmail: 'jane@example.com',
      patientPhone: '+31 6 12345678',
      reason: 'Checkup',
    }),
    true,
  );
  assert.equal(
    validateBookingDetails({
      doctorId: 'doc_1',
      slotId: 'slot_1',
      patientName: 'J',
      patientEmail: 'bad-email',
      patientPhone: '123',
      reason: '',
    }),
    false,
  );

  const appt = parseAppointment({
    id: 'appt_1',
    doctorId: 'doc_1',
    doctorName: 'Dr. Ahmed',
    patientName: 'Jane Doe',
    date: '2026-11-30',
    startTime: '09:00',
    endTime: '09:30',
    cancellationToken: 'tok_secure_1234567890',
    status: 'CONFIRMED',
    emailSent: true,
  });
  assert.equal(appt.status, 'CONFIRMED');
  assert.equal(appt.emailSent, true);
});

// Feature 04: Local appointments & optimistic cancellation
test('Feature 04 - optimisticallyCancelAppointment updates status immediately without mutating original array', () => {
  const original = [
    {
      id: 'appt_1',
      doctorId: 'doc_1',
      doctorName: 'Dr. Ahmed',
      patientName: 'Jane Doe',
      date: '2026-11-30',
      startTime: '09:00',
      endTime: '09:30',
      cancellationToken: 'tok_1',
      status: 'CONFIRMED',
    },
  ];
  const updated = optimisticallyCancelAppointment(original, 'appt_1');
  assert.equal(updated[0].status, 'CANCELLED');
  assert.equal(original[0].status, 'CONFIRMED');
  assert.deepEqual(parseCancelResponse({ id: 'appt_1', status: 'CANCELLED' }), {
    id: 'appt_1',
    status: 'CANCELLED',
  });
});

// Feature 05: Share doctor profile
test('Feature 05 - formatDoctorShareMessage builds shareable link and details', () => {
  const result = formatDoctorShareMessage(
    {
      id: 'doc_1',
      name: 'Dr. Ahmed',
      specialization: 'Cardiologist',
      description: 'Preventative heart care.',
      phone: null,
    },
    'https://carely.example.com/',
  );
  assert.equal(result.url, 'https://carely.example.com/doctors/doc_1');
  assert.match(result.message, /Dr\. Ahmed · Cardiologist/);
  assert.match(result.message, /https:\/\/carely\.example\.com\/doctors\/doc_1/);
});

// Feature 06: Doctor mobile auth
test('Feature 06 - validateDoctorRegistration and parseDoctorSession validate auth payloads', () => {
  assert.equal(
    validateDoctorRegistration({
      name: 'Dr. House',
      email: 'house@example.com',
      phone: '+31 6 12345678',
      licenseNumber: 'NL-99999',
      specialization: 'Diagnostics',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    }),
    null,
  );
  assert.equal(
    validateDoctorRegistration({
      name: 'Dr. House',
      email: 'house@example.com',
      phone: '',
      licenseNumber: 'NL-99999',
      specialization: 'Diagnostics',
      password: 'Password123!',
      confirmPassword: 'DifferentPassword!',
    }),
    'Passwords do not match.',
  );

  const session = parseDoctorSession({
    accessToken: 'jwt_token_value',
    doctor: {
      id: 'doc_1',
      name: 'Dr. House',
      email: 'house@example.com',
      specialization: 'Diagnostics',
    },
  });
  assert.equal(session.doctor.email, 'house@example.com');
  assert.throws(() => parseDoctorSession({ accessToken: 123 }));
});
