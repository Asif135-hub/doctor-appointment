import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RegisterForm } from "@/components/doctor/RegisterForm";

export const dynamic = "force-dynamic";

export default async function DoctorRegisterPage() {
  const session = await auth();

  if (session?.user?.doctorId) {
    redirect("/doctor/dashboard");
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-12">
      <section className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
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
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">Doctor Registration</h1>
        <p className="mt-2 text-sm text-slate-700">
          Create an account to publish availability and manage appointments.
        </p>

        <RegisterForm />
      </section>
    </main>
  );
}
