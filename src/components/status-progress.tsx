"use client";

import { useTranslations } from "next-intl";
import { PIPELINE_STATES } from "@/lib/pipeline";

export function StatusProgress({ status }: { status: string }) {
  const t = useTranslations("status");

  if (status === "CANCELLED") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
        {t("CANCELLED")}
      </div>
    );
  }

  const currentIndex =
    status === "COMPLETED"
      ? PIPELINE_STATES.length
      : PIPELINE_STATES.indexOf(status as (typeof PIPELINE_STATES)[number]);

  return (
    <div className="w-full overflow-x-auto">
      <ol className="flex min-w-max items-center gap-1">
        {PIPELINE_STATES.map((step, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          return (
            <li key={step} className="flex items-center">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                    done
                      ? "bg-slate-900 text-white"
                      : active
                        ? "bg-slate-900 text-white ring-4 ring-slate-200"
                        : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </div>
                <span
                  className={`w-20 text-center text-[11px] leading-tight ${
                    active ? "font-semibold text-slate-900" : "text-slate-500"
                  }`}
                >
                  {t(step)}
                </span>
              </div>
              {i < PIPELINE_STATES.length - 1 && (
                <div
                  className={`mx-1 h-0.5 w-8 sm:w-12 ${done ? "bg-slate-900" : "bg-slate-200"}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
