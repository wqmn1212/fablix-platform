import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, isAdminRole } from "@/lib/authz";
import { toClientSafeQuote } from "@/lib/quote-engine";

async function loadInquiry(id: string) {
  return prisma.inquiry.findUnique({
    where: { id },
    include: {
      files: true,
      milestones: { orderBy: { targetDate: "asc" } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } },
      quotes: { orderBy: { createdAt: "desc" } },
      user: { select: { name: true, companyName: true, email: true } },
      assignedOperator: { select: { name: true } },
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await params;
  const inquiry = await loadInquiry(id);
  if (!inquiry) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const admin = isAdminRole(session.user.role);
  if (!admin && inquiry.userId !== session.user.id) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  if (admin) return NextResponse.json(inquiry);

  // Client-facing view: strip internal cost/margin figures from every quote.
  return NextResponse.json({
    ...inquiry,
    quotes: inquiry.quotes.map(toClientSafeQuote),
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireSession();
  if (!session || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const { status, assignedOperatorId } = body as {
    status?: string;
    assignedOperatorId?: string | null;
  };

  const inquiry = await prisma.inquiry.update({
    where: { id },
    data: {
      ...(status ? { status: status as never } : {}),
      ...(assignedOperatorId !== undefined ? { assignedOperatorId } : {}),
    },
  });

  if (status) {
    await prisma.message.create({
      data: {
        inquiryId: id,
        senderType: "SYSTEM",
        content: `status_changed:${status}`,
      },
    });
  }

  return NextResponse.json(inquiry);
}
