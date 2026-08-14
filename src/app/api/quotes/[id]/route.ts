import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, isAdminRole } from "@/lib/authz";
import { toClientSafeQuote } from "@/lib/quote-engine";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await params;
  const { action } = await request.json();

  const quote = await prisma.quote.findUnique({ where: { id }, include: { inquiry: true } });
  if (!quote) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const admin = isAdminRole(session.user.role);

  if (action === "issue") {
    if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });

    const updated = await prisma.quote.update({
      where: { id },
      data: { status: "ISSUED", issuedAt: new Date() },
    });
    await prisma.inquiry.update({
      where: { id: quote.inquiryId },
      data: { status: "QUOTATION_ISSUED" },
    });
    await prisma.message.create({
      data: {
        inquiryId: quote.inquiryId,
        senderType: "SYSTEM",
        content: "quote_issued",
      },
    });

    return NextResponse.json(updated);
  }

  if (action === "approve") {
    if (!admin && quote.inquiry.userId !== session.user.id) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    if (quote.status !== "ISSUED") {
      return NextResponse.json({ error: "not_issued" }, { status: 409 });
    }

    const updated = await prisma.quote.update({
      where: { id },
      data: { status: "APPROVED", approvedAt: new Date() },
    });
    await prisma.message.create({
      data: {
        inquiryId: quote.inquiryId,
        senderType: "SYSTEM",
        content: "quote_approved",
      },
    });

    return NextResponse.json(admin ? updated : toClientSafeQuote(updated));
  }

  return NextResponse.json({ error: "invalid_action" }, { status: 400 });
}
