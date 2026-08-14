"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { ALL_STATUSES } from "@/lib/pipeline";

export function StatusChanger({ inquiryId, status }: { inquiryId: string; status: string }) {
  const t = useTranslations("status");
  const tAdmin = useTranslations("admin");
  const router = useRouter();

  async function handleChange(next: string) {
    const res = await fetch(`/api/inquiries/${inquiryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) router.refresh();
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="font-medium text-slate-600">{tAdmin("updateStatus")}</span>
      <select
        value={status}
        onChange={(e) => handleChange(e.target.value)}
        className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
      >
        {ALL_STATUSES.map((s) => (
          <option key={s} value={s}>
            {t(s)}
          </option>
        ))}
      </select>
    </label>
  );
}
