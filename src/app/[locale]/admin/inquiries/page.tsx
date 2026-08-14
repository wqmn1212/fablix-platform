import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/navigation";

export default async function AdminInquiriesPage() {
  const t = await getTranslations("admin");
  const tStatus = await getTranslations("status");

  const inquiries = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, companyName: true } },
      assignedOperator: { select: { name: true } },
      _count: { select: { quotes: true, messages: true } },
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">{t("inquiries")}</h1>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Operator</th>
              <th className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {inquiries.map((inquiry) => (
              <tr key={inquiry.id} className="border-b border-slate-50 last:border-0">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/inquiries/${inquiry.id}`}
                    className="font-medium text-slate-900 hover:underline"
                  >
                    {inquiry.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {inquiry.user.companyName ?? inquiry.user.name}
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {inquiry.inquiryType === "TYPE_A" ? "OEM/ODM" : "Sourcing"}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {tStatus(inquiry.status)}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {inquiry.assignedOperator?.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-slate-400">
                  {new Date(inquiry.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {inquiries.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  —
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
