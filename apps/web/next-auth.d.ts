import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    role: string | null;
    id: string | null;
    phoneNumber: string | null;
    user: DefaultSession["user"];
  }
}
