import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JoinForm } from "@/components/public/forms";
import { getDictionary, isLang, languages } from "@/content";
import { formatMoney } from "@/lib/money";
import { getPlans } from "@/lib/plans";

export async function generateMetadata({ params }: PageProps<"/[lang]/join">): Promise<Metadata> {
  const { lang } = await params;
  const t = getDictionary(lang);
  return {
    title: t.form.title, description: t.form.text,
    alternates: { canonical: `/${lang}/join`, languages: Object.fromEntries(languages.map((l) => [l, `/${l}/join`])) },
  };
}

export default async function JoinPage({ params, searchParams }: PageProps<"/[lang]/join">) {
  const [{ lang }, { plan }] = await Promise.all([params, searchParams]);
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const plans = await getPlans();
  return (
    <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:py-20">
      <div>
        <h1 className="mb-5 text-6xl text-white sm:text-8xl">{t.form.title}</h1>
        <p className="max-w-md text-xl">{t.form.text}</p>
        <div className="mt-8 max-w-md border-s-4 border-gold ps-4 max-lg:hidden">
          <p className="font-bold text-white">{t.referral.title}</p>
          <p className="mt-1">{t.referral.condition}</p>
        </div>
      </div>
      <JoinForm lang={lang} form={t.form} errors={t.errors} selected={plans.find((p) => p.code === plan)?.code ?? "YEARLY"}
        plans={plans.map((p) => ({ code: p.code, label: `${t.pricing.plans[p.code]} · ${formatMoney(p.price, lang)}` }))} />
    </div>
  );
}
