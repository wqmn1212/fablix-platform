"use client";

import { useState, FormEvent } from "react";
import { useTranslations } from "next-intl";
import { signIn } from "next-auth/react";
import { Link, useRouter } from "@/i18n/navigation";

export default function SignupPage() {
  const t = useTranslations("auth");
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    phone: "",
    companyName: "",
    businessRegNo: "",
    clientCategory: "MANUFACTURING" as "MANUFACTURING" | "SOURCING",
    signNda: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      setLoading(false);
      const body = await res.json().catch(() => ({}));
      setError(body.error === "email_in_use" ? t("emailInUse") : t("requiredField"));
      return;
    }

    const signInRes = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    setLoading(false);

    if (signInRes?.error) {
      setError(t("invalidCredentials"));
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("signupTitle")}</h1>
      <p className="mt-2 text-sm text-slate-500">{t("signupDesc")}</p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <Field label={t("email")}>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label={t("password")}>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label={t("name")}>
          <input
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label={t("phone")}>
          <input
            required
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label={t("companyName")}>
          <input
            required
            value={form.companyName}
            onChange={(e) => update("companyName", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label={t("businessRegNo")}>
          <input
            required
            value={form.businessRegNo}
            onChange={(e) => update("businessRegNo", e.target.value)}
            className={inputClass}
          />
        </Field>

        <div>
          <span className="block text-sm font-medium text-slate-700">
            {t("clientCategory")}
          </span>
          <div className="mt-2 flex flex-col gap-2">
            {(
              [
                ["MANUFACTURING", t("clientCategoryManufacturing")],
                ["SOURCING", t("clientCategorySourcing")],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm has-checked:border-slate-900"
              >
                <input
                  type="radio"
                  name="clientCategory"
                  checked={form.clientCategory === value}
                  onChange={() => update("clientCategory", value)}
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <label className="flex items-start gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={form.signNda}
            onChange={(e) => update("signNda", e.target.checked)}
            className="mt-0.5"
          />
          {t("ndaToggle")}
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {t("signupButton")}
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-500">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-medium text-slate-900 underline">
          {t("loginLink")}
        </Link>
      </p>
    </div>
  );
}

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      {children}
    </div>
  );
}
