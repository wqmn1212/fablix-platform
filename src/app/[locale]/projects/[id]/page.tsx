import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { StatusProgress } from "@/components/status-progress";
import { MessageThread } from "@/components/message-thread";
import { QuoteList } from "@/components/quote-list";
import { MilestoneList } from "@/components/milestone-list";
import { toClientSafeQuote } from "@/lib/quote-engine";

export default async function ProjectWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session) notFound();

  const inquiry = await prisma.inquiry.findUnique({
    where: { id },
    include: {
      files: true,
      milestones: { orderBy: { targetDate: "asc" } },
      messages: {
        orderBy: { createdAt: "asc" },
        include: { sender: { select: { name: true } } },
      },
      quotes: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!inquiry || inquiry.userId !== session.user.id) notFound();

  const t = await getTranslations("workspace");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">{inquiry.title}</h1>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <StatusProgress status={inquiry.status} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <MessageThread
            inquiryId={inquiry.id}
            initialMessages={inquiry.messages.map((m) => ({
              ...m,
              createdAt: m.createdAt.toISOString(),
            }))}
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              {t("quotes")}
            </h2>
            <div className="mt-3">
              <QuoteList quotes={inquiry.quotes.map(toClientSafeQuote) as never} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              {t("milestones")}
            </h2>
            <div className="mt-3">
              <MilestoneList
                milestones={inquiry.milestones.map((m) => ({
                  ...m,
                  targetDate: m.targetDate.toISOString(),
                }))}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              {t("fileVault")}
            </h2>
            <ul className="mt-3 flex flex-col gap-2">
              {inquiry.files.map((f) => (
                <li key={f.id}>
                  <a
                    href={f.fileUrl}
                    target="_blank"
                    className="text-sm text-slate-600 underline hover:text-slate-900"
                  >
                    📎 {f.fileName}
                  </a>
                </li>
              ))}
              {inquiry.files.length === 0 && (
                <p className="text-sm text-slate-400">—</p>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
