import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";
import { quoteCalcSchema } from "@/lib/validation";
import { calculateQuote } from "@/lib/quote-engine";

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const body = await request.json();
  const parsed = quoteCalcSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", issues: parsed.error.issues }, { status: 400 });
  }

  const { inquiryId, supplierId, ...calcInput } = parsed.data;

  // expectedNetProfit is a derived display-only figure, not a Quote column,
  // so it's intentionally left out of the fields persisted below.
  const result = calculateQuote(calcInput);

  const quote = await prisma.quote.create({
    data: {
      inquiryId,
      supplierId,
      factoryCostRmb: calcInput.factoryCostRmb,
      exchangeRate: calcInput.exchangeRate,
      dutyRatePct: calcInput.dutyRatePct,
      unitFreight: calcInput.unitFreight,
      marginPct: calcInput.marginPct,
      quantity: calcInput.quantity,
      netCostKrw: result.netCostKrw,
      clientUnitPrice: result.clientUnitPrice,
      totalItemPrice: result.totalItemPrice,
      shippingFee: result.shippingFee,
      vatAmount: result.vatAmount,
      totalAmount: result.totalAmount,
    },
  });

  return NextResponse.json(quote, { status: 201 });
}
