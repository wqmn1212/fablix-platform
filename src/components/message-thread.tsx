"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

export interface MessageItem {
  id: string;
  content: string;
  senderType: "CLIENT" | "OPERATOR" | "SYSTEM";
  createdAt: string | Date;
  sender?: { name: string } | null;
}

export function MessageThread({
  inquiryId,
  initialMessages,
}: {
  inquiryId: string;
  initialMessages: MessageItem[];
}) {
  const t = useTranslations("workspace");
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function send() {
    if (!text.trim()) return;
    setSending(true);
    const res = await fetch(`/api/inquiries/${inquiryId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });
    setSending(false);
    if (res.ok) {
      const message = await res.json();
      setMessages((prev) => [...prev, message]);
      setText("");
      router.refresh();
    }
  }

  return (
    <div className="flex h-full flex-col">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
        {t("messages")}
      </h2>
      <div className="mt-3 flex max-h-96 flex-1 flex-col gap-3 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${
              m.senderType === "SYSTEM"
                ? "mx-auto bg-slate-200 text-center text-xs text-slate-500"
                : m.senderType === "OPERATOR"
                  ? "self-start bg-white text-slate-800 shadow-sm"
                  : "self-end bg-slate-900 text-white"
            }`}
          >
            {m.senderType !== "SYSTEM" && (
              <p className="mb-0.5 text-[10px] font-medium opacity-60">
                {m.sender?.name ?? m.senderType}
              </p>
            )}
            {m.content}
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-center text-sm text-slate-400">—</p>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={t("messagePlaceholder")}
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
        />
        <button
          onClick={send}
          disabled={sending}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {t("send")}
        </button>
      </div>
    </div>
  );
}
