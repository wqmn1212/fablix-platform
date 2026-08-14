"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

export interface ClientQuote {
  id: string;
  status: string;
  clientUnitPrice: number;
  quantity: number;
  totalItemPrice: number;
  shippingFee: number;
  vatAmount: number;
  totalAmount: number;
  tieredPricing: string | null;
  exchangeRateClause: string;
}

export function QuoteList({ quotes }: { quotes: ClientQuote[] }) {
  const t = useTranslations("workspace");
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function approve(id: string) {
    setPendingId(id);
    const res = await fetch(`/api/quotes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "approve" }),
    });
    setPendingId(null);
    if (res.ok) router.refresh();
  }

  const visible = quotes.filter((q) => q.status !== "DRAFT");

  if (visible.length === 0) {
    return <p className="text-sm text-slate-400">{t("noQuotes")}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {visible.map((q) => (
        <div key={q.id} className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                q.status === "APPROVED"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {q.status}
            </span>
            <span className="text-xs text-slate-400">Qty {q.quantity.toLocaleString()}</span>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
            <dt className="text-slate-500">{t("unitPrice")}</dt>
            <dd className="text-right font-medium">
              ₩{q.clientUnitPrice.toLocaleString()}
            </dd>
            <dt className="text-slate-500">{t("shippingFee")}</dt>
            <dd className="text-right text-slate-500">
              ₩{q.shippingFee.toLocaleString()}
            </dd>
            <dt className="font-semibold text-slate-900">{t("totalAmount")}</dt>
            <dd className="text-right text-lg font-bold text-slate-900">
              ₩{q.totalAmount.toLocaleString()}
            </dd>
          </dl>

          <p className="mt-3 text-xs text-slate-400">{q.exchangeRateClause}</p>

          {q.status === "ISSUED" && (
            <button
              onClick={() => approve(q.id)}
              disabled={pendingId === q.id}
              className="mt-4 w-full rounded-full bg-slate-900 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {t("approve")}
            </button>
          )}
          {q.status === "APPROVED" && (
            <p className="mt-4 text-center text-sm font-medium text-emerald-600">
              ✓ {t("approved")}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
