// Internal cost & margin calculation engine.
// IMPORTANT: factoryCostRmb, exchangeRate, dutyRatePct, marginPct, and netCostKrw
// are operator-only figures. Never return them from an API route that a MEMBER
// (client) session can reach — only the client-facing fields marked below.

export interface QuoteCalcInput {
  factoryCostRmb: number; // per-unit factory cost in RMB
  exchangeRate: number; // buffer RMB -> KRW rate
  dutyRatePct: number; // combined customs + VAT, % of converted factory cost
  unitFreight: number; // per-unit freight in KRW
  marginPct: number; // internal margin, 0-1 (e.g. 0.25 = 25%)
  quantity: number;
}

export interface QuoteCalcResult {
  // internal (operator-only)
  netCostKrw: number;
  expectedNetProfit: number;
  // client-facing
  clientUnitPrice: number;
  totalItemPrice: number;
  shippingFee: number;
  vatAmount: number;
  totalAmount: number;
}

export function calculateQuote(input: QuoteCalcInput): QuoteCalcResult {
  const { factoryCostRmb, exchangeRate, dutyRatePct, unitFreight, marginPct, quantity } = input;

  if (marginPct >= 1 || marginPct < 0) {
    throw new Error("marginPct must be between 0 (inclusive) and 1 (exclusive)");
  }

  const convertedFactoryCost = factoryCostRmb * exchangeRate;
  const dutyAmountPerUnit = convertedFactoryCost * (dutyRatePct / 100);
  const netCostPerUnitKrw = convertedFactoryCost + dutyAmountPerUnit + unitFreight;
  const clientUnitPrice = netCostPerUnitKrw / (1 - marginPct);

  const totalItemPrice = clientUnitPrice * quantity;
  const shippingFee = unitFreight * quantity;
  const vatAmount = dutyAmountPerUnit * quantity;
  const netCostKrw = netCostPerUnitKrw * quantity;
  const expectedNetProfit = totalItemPrice - netCostKrw;

  return {
    netCostKrw: round(netCostKrw),
    expectedNetProfit: round(expectedNetProfit),
    clientUnitPrice: round(clientUnitPrice),
    totalItemPrice: round(totalItemPrice),
    shippingFee: round(shippingFee),
    vatAmount: round(vatAmount),
    totalAmount: round(totalItemPrice),
  };
}

export interface TierInput {
  qty: number;
  factoryCostRmb: number;
}

export function calculateTiers(
  base: Omit<QuoteCalcInput, "quantity" | "factoryCostRmb">,
  tiers: TierInput[],
) {
  return tiers.map((tier) => ({
    qty: tier.qty,
    unitPrice: calculateQuote({ ...base, factoryCostRmb: tier.factoryCostRmb, quantity: tier.qty })
      .clientUnitPrice,
  }));
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

// Fields safe to expose to a MEMBER-facing API/UI. Keep in sync with the Quote model.
export const CLIENT_SAFE_QUOTE_FIELDS = [
  "id",
  "inquiryId",
  "status",
  "clientUnitPrice",
  "quantity",
  "totalItemPrice",
  "shippingFee",
  "vatAmount",
  "totalAmount",
  "tieredPricing",
  "exchangeRateClause",
  "issuedAt",
  "approvedAt",
  "createdAt",
] as const;

export function toClientSafeQuote<T extends Record<string, unknown>>(quote: T) {
  const safe: Record<string, unknown> = {};
  for (const key of CLIENT_SAFE_QUOTE_FIELDS) {
    if (key in quote) safe[key] = quote[key];
  }
  return safe;
}
