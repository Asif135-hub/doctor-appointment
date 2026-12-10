"use client";

import { useActionState } from "react";
import { createAppointmentAction, type BookingFormState } from "@/lib/appointments";
import { StatusMessage } from "@/components/StatusMessage";
import { SubmitButton } from "@/components/SubmitButton";

type BookingFormProps = {
  doctorId: string;
  slotId: string;
};

const initialState: BookingFormState = {};

export function BookingForm({ doctorId, slotId }: BookingFormProps) {
  const [state, formAction] = useActionState(createAppointmentAction, initialState);

  return (
    <>
      <div className="mt-4">
        <StatusMessage message={state.error} tone="error" />
      </div>
      <form action={formAction} className="mt-5 grid gap-4">
        <input type="hidden" name="doctorId" value={doctorId} />
        <input type="hidden" name="slotId" value={slotId} />
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Full Name *
          <input
            name="patientName"
            required
            maxLength={120}
            defaultValue={state.values?.patientName ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.patientName ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.patientName}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Email *
          <input
            type="email"
            name="patientEmail"
            required
            defaultValue={state.values?.patientEmail ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.patientEmail ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.patientEmail}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Phone Number *
          <input
            type="tel"
            name="patientPhone"
            required
            defaultValue={state.values?.patientPhone ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.patientPhone ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.patientPhone}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Reason for Visit
          <textarea
            name="reason"
            maxLength={500}
            rows={4}
            defaultValue={state.values?.reason ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.reason ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.reason}</span>
          ) : null}
        </label>
        <div className="flex justify-end">
          <SubmitButton pendingText="Booking...">Confirm Appointment</SubmitButton>
        </div>
      </form>
    </>
  );
}
