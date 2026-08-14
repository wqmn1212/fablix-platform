"use client";

import { useTranslations } from "next-intl";
import { useSession, signOut } from "next-auth/react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";

const ADMIN_ROLES = ["MASTER", "ADMIN", "STAFF"];

export function Header() {
  const t = useTranslations("nav");
  const { data: session, status } = useSession();
  const role = session?.user?.role;
  const isAdmin = role ? ADMIN_ROLES.includes(role) : false;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
            F
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Fablix
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/#services" className="hover:text-slate-900">
            {t("services")}
          </Link>
          <Link href="/#categories" className="hover:text-slate-900">
            {t("categories")}
          </Link>
          <Link href="/#process" className="hover:text-slate-900">
            {t("process")}
          </Link>
          <Link href="/#trust" className="hover:text-slate-900">
            {t("trust")}
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {status === "authenticated" ? (
            <div className="hidden items-center gap-3 sm:flex">
              <Link
                href={isAdmin ? "/admin" : "/dashboard"}
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                {isAdmin ? t("admin") : t("dashboard")}
              </Link>
              <button
                onClick={() => signOut()}
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                {t("logout")}
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-3 sm:flex">
              <Link
                href="/login"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                {t("login")}
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                {t("signup")}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
