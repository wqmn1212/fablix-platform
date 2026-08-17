import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { isAdminRole } from "@/lib/authz";
import { Link } from "@/i18n/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session || !isAdminRole(session.user.role)) {
    redirect("/login");
  }

  const t = await getTranslations("admin");

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:flex-row lg:gap-8">
      <aside className="lg:w-48 lg:shrink-0">
        <p className="hidden px-2 text-xs font-semibold uppercase tracking-wide text-slate-400 lg:block">
          {t("title")}
        </p>
        <nav className="mt-0 flex gap-1 overflow-x-auto text-sm font-medium lg:mt-3 lg:flex-col lg:overflow-visible">
          <Link
            href="/admin/inquiries"
            className="shrink-0 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            {t("inquiries")}
          </Link>
          <Link
            href="/admin/suppliers"
            className="shrink-0 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            {t("suppliers")}
          </Link>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
