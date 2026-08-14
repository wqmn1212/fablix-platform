import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/navigation";

export default async function DashboardPage() {
  const t = await getTranslations("dashboard");
  const tStatus = await getTranslations("status");
  const session = await auth();

  const inquiries = session
    ? await prisma.inquiry.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { quotes: true, messages: true } } },
      })
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t("title")}</h1>
          <p className="mt-1 text-slate-500">
            {t("welcome", { name: session?.user?.name ?? "" })}
          </p>
        </div>
        <Link
          href="/inquiries/new"
          className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
        >
          + {t("newInquiry")}
        </Link>
      </div>

      <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-slate-400">
        {t("activeProjects")}
      </h2>

      {inquiries.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center">
          <p className="text-slate-500">{t("noProjects")}</p>
          <p className="mt-1 text-sm text-slate-400">{t("startFirst")}</p>
          <Link
            href="/inquiries/new"
            className="mt-6 inline-block rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            {t("newInquiry")}
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {inquiries.map((inquiry) => (
            <Link
              key={inquiry.id}
              href={`/projects/${inquiry.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-400"
            >
              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {inquiry.inquiryType === "TYPE_A" ? "OEM/ODM" : "Sourcing"}
              </span>
              <h3 className="mt-3 font-semibold text-slate-900">{inquiry.title}</h3>
              <p className="mt-1 text-sm text-slate-500">
                {t("status")}:{" "}
                <span className="font-medium text-slate-700">
                  {tStatus(inquiry.status)}
                </span>
              </p>
              <p className="mt-4 text-xs text-slate-400">
                {new Date(inquiry.createdAt).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
