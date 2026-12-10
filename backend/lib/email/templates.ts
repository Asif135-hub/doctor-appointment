import type { AppointmentEmailDetails } from "@/lib/email";

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };
    return entities[character];
  });
}

function detailsList(details: AppointmentEmailDetails) {
  return `
    <p><strong>Doctor:</strong> ${escapeHtml(details.doctorName)}</p>
    <p><strong>Date:</strong> ${escapeHtml(details.appointmentDate)}</p>
    <p><strong>Time:</strong> ${escapeHtml(details.appointmentTime)}</p>
    <p><strong>Patient:</strong> ${escapeHtml(details.patientName)}</p>
    <p><strong>Contact:</strong> ${escapeHtml(details.patientEmail)} / ${escapeHtml(details.patientPhone)}</p>
  `;
}

export function appointmentConfirmationHtml(details: AppointmentEmailDetails) {
  return `
    <h1>Appointment Confirmation</h1>
    ${detailsList(details)}
    ${
      details.cancellationUrl
        ? `<p><a href="${escapeHtml(details.cancellationUrl)}">Cancel Appointment</a></p>`
        : ""
    }
  `;
}

export function patientCancellationHtml(details: AppointmentEmailDetails) {
  return `
    <h1>Appointment Cancelled</h1>
    ${detailsList(details)}
    <p>Your appointment has been cancelled successfully.</p>
  `;
}

export function doctorCancellationHtml(details: AppointmentEmailDetails) {
  return `
    <h1>Appointment Cancelled by Doctor</h1>
    ${detailsList(details)}
    <p>The doctor has cancelled this appointment.</p>
  `;
}
