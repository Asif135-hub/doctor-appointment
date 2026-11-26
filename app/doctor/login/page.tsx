import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/doctor/LoginForm";

export const dynamic = "force-dynamic";

export default async function DoctorLoginPage() {
  const session = await auth();

  if (session?.user?.doctorId) {
    redirect("/doctor/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md border border-teal-700 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-700 hover:text-white"
        >
          <span aria-hidden="true">&larr;</span>
          Back to home
        </Link>
        <Link href="/" className="text-sm font-semibold text-teal-800">
          <span className="mt-6 block">Doctor Appointment System</span>
        </Link>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">
          Doctor Login
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          Sign in to manage appointments and availability.
        </p>
        <div className="mt-6">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
        <p className="mt-5 text-center text-sm text-slate-700">
          Need a doctor account?{" "}
          <Link href="/doctor/register" className="font-semibold text-teal-800 hover:underline">
            Register
          </Link>
        </p>
      </section>
    </main>
  );
}
