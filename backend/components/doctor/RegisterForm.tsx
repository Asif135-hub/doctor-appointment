"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerDoctorAction, type RegisterFormState } from "@/lib/doctors";
import { StatusMessage } from "@/components/StatusMessage";
import { SubmitButton } from "@/components/SubmitButton";

const initialState: RegisterFormState = {};

export function RegisterForm() {
  const [state, formAction] = useActionState(registerDoctorAction, initialState);

  return (
    <>
      <div className="mt-6">
        <StatusMessage message={state.error} tone="error" />
      </div>
      <form action={formAction} className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-slate-800 sm:col-span-2">
          Full name
          <input
            name="name"
            required
            maxLength={120}
            autoComplete="name"
            defaultValue={state.values?.name ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.name ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.name}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Email
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            defaultValue={state.values?.email ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.email ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.email}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Phone
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            defaultValue={state.values?.phone ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.phone ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.phone}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Medical license number
          <input
            name="licenseNumber"
            required
            maxLength={80}
            autoComplete="off"
            defaultValue={state.values?.licenseNumber ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2 uppercase"
          />
          {state.fieldErrors?.licenseNumber ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.licenseNumber}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Specialization
          <input
            name="specialization"
            required
            maxLength={120}
            defaultValue={state.values?.specialization ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.specialization ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.specialization}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Password
          <input
            type="password"
            name="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.password ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.password}</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Confirm password
          <input
            type="password"
            name="confirmPassword"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            className="rounded-md border border-slate-300 px-3 py-2"
          />
          {state.fieldErrors?.confirmPassword ? (
            <span className="text-xs text-rose-700">{state.fieldErrors.confirmPassword}</span>
          ) : null}
        </label>
        <div className="flex items-center justify-between gap-4 sm:col-span-2">
          <Link href="/doctor/login" className="text-sm font-medium text-teal-800 hover:underline">
            Already registered? Sign in
          </Link>
          <SubmitButton pendingText="Creating account...">Register</SubmitButton>
        </div>
      </form>
    </>
  );
}
