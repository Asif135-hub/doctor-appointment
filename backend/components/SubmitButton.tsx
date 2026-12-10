"use client";

import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  children: React.ReactNode;
  pendingText: string;
  variant?: "primary" | "danger" | "secondary";
};

export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const variants = {
    primary: "bg-teal-700 text-white hover:bg-teal-800",
    danger: "bg-rose-700 text-white hover:bg-rose-800",
    secondary: "border border-slate-300 bg-white text-slate-900 hover:border-teal-700",
  };

  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-md px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`}
    >
      {pending ? pendingText : children}
    </button>
  );
}
