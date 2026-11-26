"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { sanitizeCallbackUrl } from "@/lib/validations";

export function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"));
  const registered = searchParams.get("registered") === "1";
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setError("");

        startTransition(async () => {
          const result = await signIn("credentials", {
            email: formData.get("email"),
            password: formData.get("password"),
            callbackUrl,
            redirect: false,
          });

          if (result?.error) {
            setError("Invalid email or password.");
            return;
          }

          window.location.href = result?.url ?? callbackUrl;
        });
      }}
    >
      {registered ? (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Registration complete. You can now sign in.
        </p>
      ) : null}
      {error ? (
        <p className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </p>
      ) : null}
      <label className="grid gap-1 text-sm font-medium text-slate-800">
        Email
        <input
          type="email"
          name="email"
          required
          className="rounded-md border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium text-slate-800">
        Password
        <input
          type="password"
          name="password"
          required
          minLength={8}
          className="rounded-md border border-slate-300 px-3 py-2"
        />
      </label>
      <button
        disabled={pending}
        className="rounded-md bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
      >
        {pending ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}
