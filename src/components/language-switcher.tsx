"use client";

import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import { routing } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";

const LABELS: Record<string, string> = {
  ko: "한국어",
  zh: "中文",
  en: "English",
};

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  function handleChange(next: string) {
    router.replace(
      // @ts-expect-error -- pathname is dynamic across all routes
      { pathname, params },
      { locale: next },
    );
  }

  return (
    <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-0.5 text-xs">
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => handleChange(loc)}
          className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
            loc === locale
              ? "bg-slate-900 text-white"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          {LABELS[loc]}
        </button>
      ))}
    </div>
  );
}
