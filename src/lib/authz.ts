import { auth } from "@/auth";

export const ADMIN_ROLES = ["MASTER", "ADMIN", "STAFF"] as const;

export async function requireSession() {
  const session = await auth();
  if (!session?.user) return null;
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (!session || !ADMIN_ROLES.includes(session.user.role as (typeof ADMIN_ROLES)[number])) {
    return null;
  }
  return session;
}

export function isAdminRole(role: string | undefined) {
  return !!role && ADMIN_ROLES.includes(role as (typeof ADMIN_ROLES)[number]);
}
