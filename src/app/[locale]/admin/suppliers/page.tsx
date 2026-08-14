import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { SupplierForm } from "@/components/supplier-form";

export default async function AdminSuppliersPage() {
  const t = await getTranslations("admin");
  const suppliers = await prisma.supplier.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">{t("suppliers")}</h1>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <SupplierForm />
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Factory</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Defect Rate</th>
              <th className="px-4 py-3">Contact</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id} className="border-b border-slate-50 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">{s.factoryName}</td>
                <td className="px-4 py-3 text-slate-600">{s.location}</td>
                <td className="px-4 py-3 text-slate-600">{s.category}</td>
                <td className="px-4 py-3 text-slate-600">{s.rating}</td>
                <td className="px-4 py-3 text-slate-600">{s.defectRate}%</td>
                <td className="px-4 py-3 text-slate-400">{s.contactInfo ?? "—"}</td>
              </tr>
            ))}
            {suppliers.length === 0 && (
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
