import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, ADMIN_ROLES } from "@/lib/authz";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const operators = await prisma.user.findMany({
    where: { role: { in: [...ADMIN_ROLES] } },
    select: { id: true, name: true, role: true },
  });

  return NextResponse.json(operators);
}
