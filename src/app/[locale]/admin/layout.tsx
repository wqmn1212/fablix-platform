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
    <div className="mx-auto flex max-w-7xl gap-8 px-4 py-10 sm:px-6">
      <aside className="w-48 shrink-0">
        <p className="px-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {t("title")}
        </p>
        <nav className="mt-3 flex flex-col gap-1 text-sm font-medium">
          <Link
            href="/admin/inquiries"
            className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            {t("inquiries")}
          </Link>
          <Link
            href="/admin/suppliers"
            className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            {t("suppliers")}
          </Link>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
