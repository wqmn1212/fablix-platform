import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { id } = await params;
  const { isCompleted } = await request.json();

  const milestone = await prisma.milestone.update({
    where: { id },
    data: {
      isCompleted: Boolean(isCompleted),
      completedAt: isCompleted ? new Date() : null,
    },
  });

  return NextResponse.json(milestone);
}
