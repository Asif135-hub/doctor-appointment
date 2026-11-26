export type AppointmentEmailDetails = {
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  cancellationUrl?: string;
};

async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT ?? "465");
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (smtpHost && smtpUser && smtpPass && from) {
    const { default: nodemailer } = await import("nodemailer");
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: process.env.SMTP_SECURE
        ? process.env.SMTP_SECURE === "true"
        : smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({ from, to, subject, html });
    return { delivered: true, provider: "smtp" as const };
  }

  if (!apiKey || !from || apiKey.includes("your_")) {
    return { delivered: false, provider: "not-configured" as const };
  }

  const { Resend } = await import("resend");
  const resend = new Resend(apiKey);
  const result = await resend.emails.send({ from, to, subject, html });

  if (result.error) {
    throw new Error(`Email delivery failed: ${result.error.message}`);
  }

  return { delivered: true, provider: "resend" as const };
}

export async function sendAppointmentConfirmation(
  details: AppointmentEmailDetails,
) {
  const { appointmentConfirmationHtml } = await import("@/lib/email/templates");

  return sendEmail({
    to: details.patientEmail,
    subject: "Appointment confirmation",
    html: appointmentConfirmationHtml(details),
  });
}

export async function sendPatientCancellationConfirmation(
  details: AppointmentEmailDetails,
) {
  const { patientCancellationHtml } = await import("@/lib/email/templates");

  return sendEmail({
    to: details.patientEmail,
    subject: "Appointment cancellation confirmation",
    html: patientCancellationHtml(details),
  });
}

export async function sendDoctorCancellationNotification(
  details: AppointmentEmailDetails,
) {
  const { doctorCancellationHtml } = await import("@/lib/email/templates");

  return sendEmail({
    to: details.patientEmail,
    subject: "Appointment cancelled by doctor",
    html: doctorCancellationHtml(details),
  });
}
