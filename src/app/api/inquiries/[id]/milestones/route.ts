import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { id } = await params;
  const { title, targetDate } = await request.json();
  if (typeof title !== "string" || !title.trim() || !targetDate) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const milestone = await prisma.milestone.create({
    data: { inquiryId: id, title: title.trim(), targetDate: new Date(targetDate) },
  });

  return NextResponse.json(milestone, { status: 201 });
}
