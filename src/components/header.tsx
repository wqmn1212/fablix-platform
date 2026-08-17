"use client";

import { useState } from "react";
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
  const [open, setOpen] = useState(false);

  const navLinks = [
    ["/#services", t("services")],
    ["/#categories", t("categories")],
    ["/#process", t("process")],
    ["/#trust", t("trust")],
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
            F
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Fablix
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          {navLinks.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-slate-900">
              {label}
            </Link>
          ))}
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

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 sm:hidden"
          >
            {open ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 sm:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-slate-600">
            {navLinks.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="py-1 hover:text-slate-900"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 text-sm font-medium">
            {status === "authenticated" ? (
              <>
                <Link
                  href={isAdmin ? "/admin" : "/dashboard"}
                  onClick={() => setOpen(false)}
                  className="text-slate-600 hover:text-slate-900"
                >
                  {isAdmin ? t("admin") : t("dashboard")}
                </Link>
                <button
                  onClick={() => {
                    setOpen(false);
                    signOut();
                  }}
                  className="text-left text-slate-600 hover:text-slate-900"
                >
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="text-slate-600 hover:text-slate-900"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-slate-900 px-4 py-2 text-center text-white hover:bg-slate-700"
                >
                  {t("signup")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
