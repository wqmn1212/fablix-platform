"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";

export interface UploadedFile {
  fileUrl: string;
  fileName: string;
  fileType: string;
}

export function FileDropzone({
  label,
  fileType,
  accept,
  multiple = true,
  onChange,
}: {
  label: string;
  fileType: string;
  accept?: string;
  multiple?: boolean;
  onChange: (files: UploadedFile[]) => void;
}) {
  const t = useTranslations("wizard");
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function uploadFiles(fileList: FileList) {
    setUploading(true);
    const uploaded: UploadedFile[] = [];

    for (const file of Array.from(fileList)) {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        uploaded.push({ fileUrl: data.fileUrl, fileName: data.fileName, fileType });
      }
    }

    setFiles((prev) => {
      const next = multiple ? [...prev, ...uploaded] : uploaded;
      onChange(next);
      return next;
    });
    setUploading(false);
  }

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files);
        }}
        className={`mt-1 cursor-pointer rounded-xl border-2 border-dashed px-4 py-6 text-center text-sm transition-colors ${
          dragOver ? "border-slate-900 bg-slate-50" : "border-slate-300 text-slate-500"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => e.target.files && uploadFiles(e.target.files)}
        />
        {uploading ? "…" : t("dropzone")}
      </div>
      {files.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1">
          {files.map((f) => (
            <li key={f.fileUrl} className="truncate text-xs text-slate-500">
              📎 {f.fileName}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
