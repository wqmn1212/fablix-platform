"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";

export function SupplierForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    factoryName: "",
    location: "",
    category: "",
    contactInfo: "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSubmitting(false);
    if (res.ok) {
      setForm({ factoryName: "", location: "", category: "", contactInfo: "" });
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <input
        placeholder="Factory name"
        required
        value={form.factoryName}
        onChange={(e) => setForm((f) => ({ ...f, factoryName: e.target.value }))}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <input
        placeholder="Location"
        required
        value={form.location}
        onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <input
        placeholder="Category"
        required
        value={form.category}
        onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <input
        placeholder="Contact info"
        value={form.contactInfo}
        onChange={(e) => setForm((f) => ({ ...f, contactInfo: e.target.value }))}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={submitting}
        className="col-span-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50 sm:col-span-4"
      >
        + Add Supplier
      </button>
    </form>
  );
}
