import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const CATEGORY_KEYS = [
  "categoryAppliance",
  "categoryFurniture",
  "categoryLifestyle",
  "categoryMachinery",
  "categoryParts",
  "categoryBattery",
  "categoryPackaging",
  "categoryFinishing",
] as const;

const CATEGORY_ICONS: Record<(typeof CATEGORY_KEYS)[number], string> = {
  categoryAppliance: "🔌",
  categoryFurniture: "🪑",
  categoryLifestyle: "🧴",
  categoryMachinery: "⚙️",
  categoryParts: "🔩",
  categoryBattery: "🔋",
  categoryPackaging: "📦",
  categoryFinishing: "✨",
};

const PROCESS_KEYS = [
  "process1",
  "process2",
  "process3",
  "process4",
  "process5",
  "process6",
  "process7",
] as const;

const TRUST_KEYS = [
  ["trust1Title", "trust1Desc", "💰"],
  ["trust2Title", "trust2Desc", "📡"],
  ["trust3Title", "trust3Desc", "🧑‍🔧"],
  ["trust4Title", "trust4Desc", "📝"],
  ["trust5Title", "trust5Desc", "📮"],
  ["trust6Title", "trust6Desc", "🚚"],
] as const;

export default function LandingPage() {
  const t = useTranslations("landing");

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-medium tracking-wide text-slate-200">
            {t("heroBadge")}
          </span>
          <h1 className="mt-6 max-w-3xl whitespace-pre-line text-4xl font-bold tracking-tight sm:text-5xl">
            {t("heroTitle")}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-300">
            {t("heroDesc")}
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-200"
            >
              {t("ctaPrimary")}
            </Link>
            <Link
              href="/#services"
              className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              {t("ctaSecondary")}
            </Link>
          </div>

          <dl className="mt-20 grid grid-cols-2 gap-8 border-t border-white/10 pt-10 sm:grid-cols-4">
            {(
              [
                ["statClients", "500+"],
                ["statFactories", "300+"],
                ["statCountries", "20+"],
                ["statSatisfaction", "92%"],
              ] as const
            ).map(([key, value]) => (
              <div key={key}>
                <dt className="text-3xl font-bold">{value}</dt>
                <dd className="mt-1 text-sm text-slate-400">{t(key)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
          {t("servicesTitle")}
        </h2>
        <p className="mt-3 max-w-2xl text-slate-500">{t("servicesDesc")}</p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {(
            [
              ["service1Title", "service1Desc", "🛠️"],
              ["service2Title", "service2Desc", "🔍"],
              ["service3Title", "service3Desc", "✅"],
              ["service4Title", "service4Desc", "🚢"],
            ] as const
          ).map(([titleKey, descKey, icon]) => (
            <div
              key={titleKey}
              className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm"
            >
              <span className="text-3xl">{icon}</span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {t(titleKey)}
              </h3>
              <p className="mt-2 text-sm text-slate-500">{t(descKey)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            {t("categoriesTitle")}
          </h2>
          <p className="mt-3 max-w-2xl text-slate-500">{t("categoriesDesc")}</p>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {CATEGORY_KEYS.map((key) => (
              <div
                key={key}
                className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center"
              >
                <span className="text-3xl">{CATEGORY_ICONS[key]}</span>
                <span className="text-sm font-medium text-slate-700">
                  {t(key)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
          {t("processTitle")}
        </h2>
        <p className="mt-3 max-w-2xl text-slate-500">{t("processDesc")}</p>

        <ol className="mt-12 grid gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {PROCESS_KEYS.map((key, i) => (
            <li
              key={key}
              className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-white p-4"
            >
              <span className="text-xs font-semibold text-slate-400">
                STEP {i + 1}
              </span>
              <span className="text-sm font-semibold text-slate-900">
                {t(key)}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Trust */}
      <section id="trust" className="bg-slate-900 py-24 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">{t("trustTitle")}</h2>
          <p className="mt-3 max-w-2xl text-slate-300">{t("trustDesc")}</p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TRUST_KEYS.map(([titleKey, descKey, icon]) => (
              <div
                key={titleKey}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <span className="text-2xl">{icon}</span>
                <h3 className="mt-3 font-semibold">{t(titleKey)}</h3>
                <p className="mt-2 text-sm text-slate-300">{t(descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
          {t("finalCtaTitle")}
        </h2>
        <p className="mt-3 text-slate-500">{t("finalCtaDesc")}</p>
        <Link
          href="/signup"
          className="mt-8 inline-block rounded-full bg-slate-900 px-8 py-3 text-sm font-semibold text-white hover:bg-slate-700"
        >
          {t("finalCtaButton")}
        </Link>
      </section>
    </div>
  );
}
