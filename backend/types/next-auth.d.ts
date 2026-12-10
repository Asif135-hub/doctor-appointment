import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: Role;
    doctorId?: string;
  }

  interface Session {
    user: {
      id: string;
      role?: Role;
      doctorId?: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
    doctorId?: string;
  }
}
