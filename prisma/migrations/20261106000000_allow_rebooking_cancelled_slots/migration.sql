-- Preserve cancelled appointment history while allowing a released slot to be booked again.
CREATE INDEX `Appointment_slotId_idx` ON `Appointment`(`slotId`);
DROP INDEX `Appointment_slotId_key` ON `Appointment`;
