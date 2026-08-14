"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

export interface Operator {
  id: string;
  name: string;
}

export function OperatorAssign({
  inquiryId,
  operators,
  assignedOperatorId,
}: {
  inquiryId: string;
  operators: Operator[];
  assignedOperatorId: string | null;
}) {
  const t = useTranslations("admin");
  const router = useRouter();

  async function handleChange(next: string) {
    const res = await fetch(`/api/inquiries/${inquiryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignedOperatorId: next || null }),
    });
    if (res.ok) router.refresh();
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="font-medium text-slate-600">{t("assignOperator")}</span>
      <select
        value={assignedOperatorId ?? ""}
        onChange={(e) => handleChange(e.target.value)}
        className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
      >
        <option value="">—</option>
        {operators.map((op) => (
          <option key={op.id} value={op.id}>
            {op.name}
          </option>
        ))}
      </select>
    </label>
  );
}
