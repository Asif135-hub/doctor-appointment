import Link from "next/link";

export function PublicNav() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-sm font-bold text-teal-800">
          Doctor Appointment System
        </Link>
        <div className="flex items-center gap-4 text-sm font-medium text-slate-700">
          <Link href="/doctors" className="hover:text-teal-800">
            Doctors
          </Link>
          <Link href="/doctor/login" className="hover:text-teal-800">
            Doctor Login
          </Link>
          <Link href="/doctor/register" className="hover:text-teal-800">
            Register
          </Link>
        </div>
      </nav>
    </header>
  );
}
