"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

export interface MilestoneItem {
  id: string;
  title: string;
  targetDate: string | Date;
  isCompleted: boolean;
}

function daysUntil(date: string | Date) {
  const diff = new Date(date).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function MilestoneList({
  milestones,
  editable = false,
}: {
  milestones: MilestoneItem[];
  editable?: boolean;
}) {
  const t = useTranslations("workspace");
  const router = useRouter();

  async function toggle(id: string, next: boolean) {
    const res = await fetch(`/api/milestones/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isCompleted: next }),
    });
    if (res.ok) router.refresh();
  }

  if (milestones.length === 0) {
    return <p className="text-sm text-slate-400">—</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {milestones.map((m) => {
        const d = daysUntil(m.targetDate);
        return (
          <li
            key={m.id}
            className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
          >
            <div className="flex items-center gap-2">
              {editable ? (
                <input
                  type="checkbox"
                  checked={m.isCompleted}
                  onChange={(e) => toggle(m.id, e.target.checked)}
                />
              ) : (
                <span>{m.isCompleted ? "✅" : "⬜️"}</span>
              )}
              <span className={m.isCompleted ? "text-slate-400 line-through" : "text-slate-700"}>
                {m.title}
              </span>
            </div>
            <span className="text-xs text-slate-400">
              {new Date(m.targetDate).toLocaleDateString()}
              {!m.isCompleted && d >= 0 && ` · ${t("dday", { days: d })}`}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
