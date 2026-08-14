import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="border-t border-slate-100 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-slate-900">{t("company")}</p>
            <p>{t("desc")}</p>
          </div>
          <p>
            &copy; {new Date().getFullYear()} Fablix. {t("rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}
