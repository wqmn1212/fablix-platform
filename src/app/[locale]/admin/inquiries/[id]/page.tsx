import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { StatusProgress } from "@/components/status-progress";
import { StatusChanger } from "@/components/status-changer";
import { OperatorAssign } from "@/components/operator-assign";
import { MessageThread } from "@/components/message-thread";
import { MilestoneList } from "@/components/milestone-list";
import { QuoteAdminPanel } from "@/components/quote-admin-panel";
import { ADMIN_ROLES } from "@/lib/authz";

export default async function AdminInquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [inquiry, operators, suppliers] = await Promise.all([
    prisma.inquiry.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, companyName: true, email: true, phone: true } },
        files: true,
        milestones: { orderBy: { targetDate: "asc" } },
        messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } },
        quotes: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.user.findMany({
      where: { role: { in: [...ADMIN_ROLES] } },
      select: { id: true, name: true },
    }),
    prisma.supplier.findMany({ select: { id: true, factoryName: true } }),
  ]);

  if (!inquiry) notFound();

  const tWorkspace = await getTranslations("workspace");

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{inquiry.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {inquiry.user.companyName ?? inquiry.user.name} · {inquiry.user.email}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <StatusChanger inquiryId={inquiry.id} status={inquiry.status} />
          <OperatorAssign
            inquiryId={inquiry.id}
            operators={operators}
            assignedOperatorId={inquiry.assignedOperatorId}
          />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <StatusProgress status={inquiry.status} />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Inquiry Details
        </h2>
        <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm sm:grid-cols-4">
          <dt className="text-slate-400">Type</dt>
          <dd>{inquiry.inquiryType === "TYPE_A" ? "OEM/ODM" : "Sourcing"}</dd>
          <dt className="text-slate-400">Target Qty</dt>
          <dd>{inquiry.targetQty?.toLocaleString() ?? "—"}</dd>
          <dt className="text-slate-400">Target Price</dt>
          <dd>{inquiry.targetPrice ? `₩${inquiry.targetPrice.toLocaleString()}` : "—"}</dd>
          <dt className="text-slate-400">NDA</dt>
          <dd>{inquiry.ndaRequired ? "Required" : "—"}</dd>
          {inquiry.inquiryType === "TYPE_A" ? (
            <>
              <dt className="text-slate-400">Material</dt>
              <dd>{inquiry.material || "—"}</dd>
              <dt className="text-slate-400">Certifications</dt>
              <dd>{inquiry.certifications || "—"}</dd>
            </>
          ) : (
            <>
              <dt className="text-slate-400">Customization</dt>
              <dd>{inquiry.customization || "—"}</dd>
              <dt className="text-slate-400">References</dt>
              <dd className="whitespace-pre-line">{inquiry.referenceLinks || "—"}</dd>
            </>
          )}
        </dl>

        {inquiry.files.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {inquiry.files.map((f) => (
              <a
                key={f.id}
                href={f.fileUrl}
                target="_blank"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:border-slate-900"
              >
                📎 {f.fileName}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        <QuoteAdminPanel inquiryId={inquiry.id} suppliers={suppliers} quotes={inquiry.quotes} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <MessageThread
            inquiryId={inquiry.id}
            initialMessages={inquiry.messages.map((m) => ({
              ...m,
              createdAt: m.createdAt.toISOString(),
            }))}
          />
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            {tWorkspace("milestones")}
          </h2>
          <div className="mt-3">
            <MilestoneList
              editable
              milestones={inquiry.milestones.map((m) => ({
                ...m,
                targetDate: m.targetDate.toISOString(),
              }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
