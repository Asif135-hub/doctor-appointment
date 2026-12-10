import { PrismaClient, SlotStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const TZ_OFFSET = "1970-01-01T";

function dateOnly(daysFromToday: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(0, 0, 0, 0);
  return date;
}

function timeOnly(time: string) {
  return new Date(`${TZ_OFFSET}${time}:00.000Z`);
}

async function upsertDoctor(input: {
  name: string;
  email: string;
  password: string;
  licenseNumber: string;
  specialization: string;
  phone: string;
  description: string;
}) {
  const passwordHash = await bcrypt.hash(input.password, 12);

  return prisma.user.upsert({
    where: { email: input.email },
    update: {
      name: input.name,
      passwordHash,
      doctor: {
        update: {
          licenseNumber: input.licenseNumber,
          specialization: input.specialization,
          phone: input.phone,
          description: input.description,
        },
      },
    },
    create: {
      name: input.name,
      email: input.email,
      passwordHash,
      doctor: {
        create: {
          licenseNumber: input.licenseNumber,
          specialization: input.specialization,
          phone: input.phone,
          description: input.description,
        },
      },
    },
    include: { doctor: true },
  });
}

async function createSlots(doctorId: string, daysFromToday: number) {
  const date = dateOnly(daysFromToday);
  const slots = [
    ["09:00", "09:30"],
    ["09:30", "10:00"],
    ["10:00", "10:30"],
    ["10:30", "11:00"],
    ["11:00", "11:30"],
    ["11:30", "12:00"],
  ];

  await prisma.availabilitySlot.createMany({
    data: slots.map(([start, end]) => ({
      doctorId,
      date,
      startTime: timeOnly(start),
      endTime: timeOnly(end),
      status: SlotStatus.AVAILABLE,
    })),
    skipDuplicates: true,
  });
}

async function main() {
  const ahmed = await upsertDoctor({
    name: "Dr. Ahmed",
    email: "ahmed@example.com",
    password: "DevPassword123!",
    licenseNumber: "NL-DEMO-10001",
    specialization: "Cardiologist",
    phone: "+31 20 123 4567",
    description:
      "Experienced cardiologist focused on preventative heart care and patient education.",
  });

  const sarah = await upsertDoctor({
    name: "Dr. Sarah",
    email: "sarah@example.com",
    password: "DevPassword123!",
    licenseNumber: "NL-DEMO-10002",
    specialization: "General Practitioner",
    phone: "+31 20 765 4321",
    description:
      "General practitioner providing accessible primary care for adults and families.",
  });

  if (!ahmed.doctor || !sarah.doctor) {
    throw new Error("Seed doctors were not created.");
  }

  await createSlots(ahmed.doctor.id, 1);
  await createSlots(ahmed.doctor.id, 2);
  await createSlots(sarah.doctor.id, 1);
  await createSlots(sarah.doctor.id, 3);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
