"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { calculateQuote } from "@/lib/quote-engine";

export interface AdminQuote {
  id: string;
  status: string;
  factoryCostRmb: number;
  exchangeRate: number;
  dutyRatePct: number;
  unitFreight: number;
  marginPct: number;
  quantity: number;
  netCostKrw: number;
  clientUnitPrice: number;
  totalAmount: number;
  expectedNetProfit?: number;
}

export interface SupplierOption {
  id: string;
  factoryName: string;
}

const numberFmt = (n: number) => Math.round(n).toLocaleString();

export function QuoteAdminPanel({
  inquiryId,
  suppliers,
  quotes,
}: {
  inquiryId: string;
  suppliers: SupplierOption[];
  quotes: AdminQuote[];
}) {
  const t = useTranslations("admin");
  const router = useRouter();

  const [form, setForm] = useState({
    factoryCostRmb: "",
    exchangeRate: "195",
    dutyRatePct: "10",
    unitFreight: "",
    marginPct: "25",
    quantity: "",
    supplierId: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [issuingId, setIssuingId] = useState<string | null>(null);

  const preview = useMemo(() => {
    const factoryCostRmb = Number(form.factoryCostRmb);
    const exchangeRate = Number(form.exchangeRate);
    const dutyRatePct = Number(form.dutyRatePct);
    const unitFreight = Number(form.unitFreight);
    const marginPct = Number(form.marginPct) / 100;
    const quantity = Number(form.quantity);

    if (!factoryCostRmb || !exchangeRate || !quantity || marginPct >= 1 || marginPct < 0) {
      return null;
    }

    try {
      return calculateQuote({
        factoryCostRmb,
        exchangeRate,
        dutyRatePct,
        unitFreight,
        marginPct,
        quantity,
      });
    } catch {
      return null;
    }
  }, [form]);

  async function createQuote() {
    setSubmitting(true);
    const res = await fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiryId,
        factoryCostRmb: form.factoryCostRmb,
        exchangeRate: form.exchangeRate,
        dutyRatePct: form.dutyRatePct,
        unitFreight: form.unitFreight,
        marginPct: Number(form.marginPct) / 100,
        quantity: form.quantity,
        supplierId: form.supplierId || undefined,
      }),
    });
    setSubmitting(false);
    if (res.ok) router.refresh();
  }

  async function issueQuote(id: string) {
    setIssuingId(id);
    const res = await fetch(`/api/quotes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "issue" }),
    });
    setIssuingId(null);
    if (res.ok) router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          {t("costEngine")}
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <NumField label={t("factoryCostRmb")} value={form.factoryCostRmb} onChange={(v) => setForm((f) => ({ ...f, factoryCostRmb: v }))} />
          <NumField label={t("exchangeRate")} value={form.exchangeRate} onChange={(v) => setForm((f) => ({ ...f, exchangeRate: v }))} />
          <NumField label={t("dutyRatePct")} value={form.dutyRatePct} onChange={(v) => setForm((f) => ({ ...f, dutyRatePct: v }))} />
          <NumField label={t("unitFreight")} value={form.unitFreight} onChange={(v) => setForm((f) => ({ ...f, unitFreight: v }))} />
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700">
              {t("marginPct")}: {form.marginPct}%
            </label>
            <input
              type="range"
              min={0}
              max={80}
              value={form.marginPct}
              onChange={(e) => setForm((f) => ({ ...f, marginPct: e.target.value }))}
              className="mt-2 w-full"
            />
          </div>
          <NumField label={t("quantity")} value={form.quantity} onChange={(v) => setForm((f) => ({ ...f, quantity: v }))} />
          <div>
            <label className="block text-sm font-medium text-slate-700">Supplier</label>
            <select
              value={form.supplierId}
              onChange={(e) => setForm((f) => ({ ...f, supplierId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">—</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.factoryName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {preview && (
          <div className="mt-5 rounded-xl bg-slate-900 p-4 text-white">
            <dl className="grid grid-cols-2 gap-y-1.5 text-sm">
              <dt className="text-slate-300">{t("netCost")}</dt>
              <dd className="text-right">₩{numberFmt(preview.netCostKrw)}</dd>
              <dt className="text-slate-300">{t("clientUnitPrice")}</dt>
              <dd className="text-right font-semibold">₩{numberFmt(preview.clientUnitPrice)}</dd>
              <dt className="text-slate-300">{t("netProfit")}</dt>
              <dd className="text-right text-emerald-400">
                ₩{numberFmt(preview.expectedNetProfit)}
              </dd>
            </dl>
          </div>
        )}

        <button
          onClick={createQuote}
          disabled={!preview || submitting}
          className="mt-5 w-full rounded-full bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
        >
          + Create Quote
        </button>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Quotes
        </h2>
        <div className="mt-4 flex flex-col gap-3">
          {quotes.map((q) => (
            <div key={q.id} className="rounded-xl border border-slate-200 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-900">
                  Qty {q.quantity.toLocaleString()}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    q.status === "DRAFT"
                      ? "bg-slate-100 text-slate-600"
                      : q.status === "APPROVED"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {q.status}
                </span>
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-y-1 text-xs text-slate-500">
                <dt>{t("netCost")}</dt>
                <dd className="text-right">₩{numberFmt(q.netCostKrw)}</dd>
                <dt>{t("clientUnitPrice")}</dt>
                <dd className="text-right font-medium text-slate-800">
                  ₩{numberFmt(q.clientUnitPrice)}
                </dd>
              </dl>
              {q.status === "DRAFT" && (
                <button
                  onClick={() => issueQuote(q.id)}
                  disabled={issuingId === q.id}
                  className="mt-3 w-full rounded-full bg-slate-900 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
                >
                  {t("issueQuote")}
                </button>
              )}
            </div>
          ))}
          {quotes.length === 0 && <p className="text-sm text-slate-400">—</p>}
        </div>
      </div>
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
      />
    </div>
  );
}
