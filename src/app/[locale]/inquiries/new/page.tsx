"use client";

import { useState, FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { FileDropzone, type UploadedFile } from "@/components/file-dropzone";

type InquiryType = "TYPE_A" | "TYPE_B";

export default function NewInquiryPage() {
  const t = useTranslations("wizard");
  const router = useRouter();

  const [inquiryType, setInquiryType] = useState<InquiryType>("TYPE_A");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [common, setCommon] = useState({
    title: "",
    targetQty: "",
    targetAnnualQty: "",
    targetPrice: "",
    ndaRequired: false,
  });
  const [typeA, setTypeA] = useState({
    material: "",
    color: "",
    surfaceFinish: "",
    certifications: "",
  });
  const [typeB, setTypeB] = useState({
    referenceLinks: "",
    customization: [] as string[],
  });
  const [files, setFiles] = useState<Record<string, UploadedFile[]>>({});

  function mergeFiles(key: string, list: UploadedFile[]) {
    setFiles((prev) => ({ ...prev, [key]: list }));
  }

  function toggleCustomization(value: string) {
    setTypeB((prev) => ({
      ...prev,
      customization: prev.customization.includes(value)
        ? prev.customization.filter((v) => v !== value)
        : [...prev.customization, value],
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const allFiles = Object.values(files).flat();

    const payload = {
      inquiryType,
      title: common.title,
      targetQty: common.targetQty || undefined,
      targetAnnualQty: common.targetAnnualQty || undefined,
      targetPrice: common.targetPrice || undefined,
      ndaRequired: common.ndaRequired,
      ...(inquiryType === "TYPE_A"
        ? typeA
        : { referenceLinks: typeB.referenceLinks, customization: typeB.customization.join(",") }),
      files: allFiles,
    };

    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!res.ok) {
      setError("submit_failed");
      return;
    }

    const inquiry = await res.json();
    router.push(`/projects/${inquiry.id}`);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("title")}</h1>

      <div className="mt-6 flex rounded-full border border-slate-200 bg-slate-50 p-1 text-sm font-medium">
        {(
          [
            ["TYPE_A", t("tabA")],
            ["TYPE_B", t("tabB")],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setInquiryType(value)}
            className={`flex-1 rounded-full px-4 py-2 transition-colors ${
              inquiryType === value ? "bg-white shadow text-slate-900" : "text-slate-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
        <Field label={t("commonTitle")}>
          <input
            required
            value={common.title}
            onChange={(e) => setCommon((c) => ({ ...c, title: e.target.value }))}
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label={t("targetQty")}>
            <input
              type="number"
              min={1}
              value={common.targetQty}
              onChange={(e) => setCommon((c) => ({ ...c, targetQty: e.target.value }))}
              className={inputClass}
            />
          </Field>
          <Field label={t("targetAnnualQty")}>
            <input
              type="number"
              min={1}
              value={common.targetAnnualQty}
              onChange={(e) => setCommon((c) => ({ ...c, targetAnnualQty: e.target.value }))}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label={t("targetPrice")}>
          <input
            type="number"
            min={0}
            value={common.targetPrice}
            onChange={(e) => setCommon((c) => ({ ...c, targetPrice: e.target.value }))}
            className={inputClass}
          />
        </Field>

        {inquiryType === "TYPE_A" ? (
          <>
            <div className="grid grid-cols-2 gap-4">
              <Field label={t("material")}>
                <input
                  value={typeA.material}
                  onChange={(e) => setTypeA((s) => ({ ...s, material: e.target.value }))}
                  className={inputClass}
                />
              </Field>
              <Field label={t("color")}>
                <input
                  value={typeA.color}
                  onChange={(e) => setTypeA((s) => ({ ...s, color: e.target.value }))}
                  className={inputClass}
                />
              </Field>
            </div>
            <Field label={t("surfaceFinish")}>
              <input
                value={typeA.surfaceFinish}
                onChange={(e) => setTypeA((s) => ({ ...s, surfaceFinish: e.target.value }))}
                className={inputClass}
              />
            </Field>
            <Field label={t("certifications")}>
              <input
                placeholder="KC, CE, FDA"
                value={typeA.certifications}
                onChange={(e) => setTypeA((s) => ({ ...s, certifications: e.target.value }))}
                className={inputClass}
              />
            </Field>

            <FileDropzone
              label={t("uploadCad")}
              fileType="CAD_3D"
              accept=".step,.stp,.iges,.igs"
              onChange={(list) => mergeFiles("cad3d", list)}
            />
            <FileDropzone
              label={t("uploadDrawing")}
              fileType="CAD_2D"
              accept=".dwg,.dxf,.pdf"
              onChange={(list) => mergeFiles("cad2d", list)}
            />
            <FileDropzone
              label={t("uploadBom")}
              fileType="BOM"
              accept=".xls,.xlsx,.csv"
              multiple={false}
              onChange={(list) => mergeFiles("bom", list)}
            />
          </>
        ) : (
          <>
            <Field label={t("referenceLinks")}>
              <textarea
                rows={3}
                value={typeB.referenceLinks}
                onChange={(e) => setTypeB((s) => ({ ...s, referenceLinks: e.target.value }))}
                className={inputClass}
              />
            </Field>

            <div>
              <span className="block text-sm font-medium text-slate-700">
                {t("customization")}
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    ["RAW", t("customRaw")],
                    ["LOGO_PRINT", t("customLogo")],
                    ["CUSTOM_PACKAGING", t("customPackaging")],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    type="button"
                    key={value}
                    onClick={() => toggleCustomization(value)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                      typeB.customization.includes(value)
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-300 text-slate-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <FileDropzone
              label={t("uploadImages")}
              fileType="IMAGE"
              accept="image/*,video/*"
              onChange={(list) => mergeFiles("images", list)}
            />
          </>
        )}

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={common.ndaRequired}
            onChange={(e) => setCommon((c) => ({ ...c, ndaRequired: e.target.checked }))}
          />
          {t("ndaRequired")}
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {submitting ? t("submitting") : t("submit")}
        </button>
      </form>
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
