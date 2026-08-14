import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Edge-safe `auth()` for middleware: only decodes/verifies the JWT session
// cookie, never touches Prisma.
export const { auth } = NextAuth(authConfig);
