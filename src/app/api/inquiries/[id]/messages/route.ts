import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, isAdminRole } from "@/lib/authz";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await params;
  const inquiry = await prisma.inquiry.findUnique({ where: { id }, select: { userId: true } });
  if (!inquiry) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const admin = isAdminRole(session.user.role);
  if (!admin && inquiry.userId !== session.user.id) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { content } = await request.json();
  if (typeof content !== "string" || !content.trim()) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: {
      inquiryId: id,
      senderId: session.user.id,
      senderType: admin ? "OPERATOR" : "CLIENT",
      content: content.trim(),
    },
  });

  // TODO: dispatch this message as an outbound email to the client/operator
  // and record the returned provider message id on emailMessageId, so that
  // the client's reply can be matched back to this ticket by an inbound
  // email webhook.

  return NextResponse.json(message, { status: 201 });
}
