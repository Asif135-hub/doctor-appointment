import Link from "next/link";
import { signOut } from "@/lib/auth";

const links = [
  { href: "/doctor/dashboard", label: "Dashboard" },
  { href: "/doctor/dashboard/appointments", label: "Appointments" },
  { href: "/doctor/dashboard/availability", label: "Availability" },
  { href: "/doctor/dashboard/profile", label: "Profile" },
];

export function DoctorNav() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/doctor/dashboard" className="font-bold text-teal-800">
          Doctor Dashboard
        </Link>
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-teal-800">
              {link.label}
            </Link>
          ))}
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/doctor/login" });
            }}
          >
            <button className="rounded-md border border-slate-300 px-3 py-1.5 hover:border-teal-700">
              Logout
            </button>
          </form>
        </div>
      </nav>
    </header>
  );
}
