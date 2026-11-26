import Link from "next/link";

export default function Home() {
  return (
    <main>
      <section
        className="relative flex min-h-[82vh] items-center overflow-hidden bg-slate-900 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/clinic-consultation-hero.png')" }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,33,37,0.94)_0%,rgba(8,33,37,0.78)_42%,rgba(8,33,37,0.08)_78%)]" />
        <div className="relative mx-auto w-full max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
          <p className="mb-4 text-sm font-semibold uppercase text-teal-200">
            Doctor Appointment System
          </p>
          <h1 className="text-4xl font-semibold text-white sm:text-6xl">
            Find a doctor and book an appointment.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-100">
            A secure appointment platform for patients to book available time
            slots and for doctors to manage their schedules.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/doctors"
              className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              Find a Doctor
            </Link>
            <Link
              href="/doctor/login"
              className="rounded-md border border-white/60 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Doctor Login
            </Link>
          </div>
          </div>
        </div>
      </section>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-teal-800">Choose confidently</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Browse registered doctors and their specializations.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-teal-800">Book instantly</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Select a live appointment slot without creating an account.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-teal-800">Stay informed</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Receive appointment details and a secure cancellation link.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
