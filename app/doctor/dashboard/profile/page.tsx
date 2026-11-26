import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProfileForm } from "@/components/doctor/ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  const doctorId = session?.user?.doctorId;

  if (!doctorId) {
    redirect("/doctor/login");
  }

  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    include: { user: true },
  });

  if (!doctor) {
    redirect("/doctor/login");
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-950">Profile</h1>
        <p className="mt-2 text-slate-700">
          Keep your public doctor information up to date.
        </p>
      </div>

      <ProfileForm
        name={doctor.user.name}
        email={doctor.user.email}
        licenseNumber={doctor.licenseNumber}
        specialization={doctor.specialization}
        phone={doctor.phone ?? ""}
        description={doctor.description ?? ""}
      />
    </main>
  );
}
