import { DoctorNav } from "@/components/doctor/DoctorNav";

export default function DoctorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <DoctorNav />
      {children}
    </>
  );
}
