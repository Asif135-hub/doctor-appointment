"use client";

import { useActionState } from "react";
import { updateDoctorProfileAction, type ProfileFormState } from "@/lib/availability";
import { StatusMessage } from "@/components/StatusMessage";
import { SubmitButton } from "@/components/SubmitButton";

type ProfileFormProps = {
  name: string;
  email: string;
  licenseNumber: string;
  specialization: string;
  phone: string;
  description: string;
};

export function ProfileForm({
  name,
  email,
  licenseNumber,
  specialization,
  phone,
  description,
}: ProfileFormProps) {
  const [state, formAction] = useActionState<ProfileFormState, FormData>(
    updateDoctorProfileAction,
    {
      values: { specialization, phone, description },
    },
  );

  return (
    <>
      <div className="mb-5 grid gap-3">
        <StatusMessage message={state.success} tone="success" />
        <StatusMessage message={state.error} tone="error" />
      </div>

      <form
        action={formAction}
        className="grid gap-4 rounded-lg border border-slate-200 bg-white p-6"
      >
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Name
          <input
            value={name}
            readOnly
            className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-slate-600"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Email
          <input
            value={email}
            readOnly
            className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-slate-600"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Medical license number
          <input
            value={licenseNumber}
            readOnly
            className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-slate-600"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Specialization
          <input
            name="specialization"
            defaultValue={state.values?.specialization ?? specialization}
            required
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.specialization ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.specialization}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Phone
          <input
            name="phone"
            defaultValue={state.values?.phone ?? phone}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.phone ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.phone}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Description
          <textarea
            name="description"
            defaultValue={state.values?.description ?? description}
            maxLength={1000}
            rows={6}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.description ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.description}</span>
          ) : null}
        </label>
        <div>
          <SubmitButton pendingText="Saving...">Save Profile</SubmitButton>
        </div>
      </form>
    </>
  );
}
