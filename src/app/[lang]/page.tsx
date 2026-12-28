import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ContactForm } from "@/components/public/forms";
import { Journey, Programs, Slot } from "@/components/public/journey";
import { Tilt } from "@/components/public/motion";
import { getDictionary, isLang, languages } from "@/content";
import { classes, isExample } from "@/content/schedule";
import { formatMoney } from "@/lib/money";
import { getPlans } from "@/lib/plans";
import { site } from "@/lib/site";

// Built on the first visit, then cached. Saving a price in the admin refreshes it at once.
export const revalidate = 3600;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return { alternates: { canonical: `/${lang}`, languages: { ...Object.fromEntries(languages.map((l) => [l, `/${l}`])), "x-default": "/fr" } } };
}

const wrap = "mx-auto max-w-[96rem] px-4 sm:px-8";
const isSet = (value: string) => !!value && !value.startsWith("[");

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const plans = await getPlans();
  const price = (n: number) => formatMoney(n, lang);
  const monthly = plans.find((p) => p.code === "MONTHLY")?.price ?? 0;
  const yearly = plans.find((p) => p.code === "YEARLY");
  const saved = yearly ? monthly * 12 - yearly.price : 0;
  const choose = (code: keyof typeof t.pricing.plans) => t.pricing.choose.replace("{x}", lang === "fr" ? t.pricing.plans[code].toLowerCase() : t.pricing.plans[code]);
  const period = (p: (typeof plans)[number]) => `${t.pricing.period[p.code]}${p.months > 1 ? `${lang === "ar" ? "،" : ","} ${t.pricing.perMonth.replace("{x}", price(Math.round(p.price / p.months)))}` : ""}`;
  const times = [...new Set(classes.map((c) => c.time))].sort();

  const jsonLd = {
    "@context": "https://schema.org", "@type": "ExerciseGym", name: site.name, url: `${site.url}/${lang}`, image: `${site.url}/images/facade.webp`,
    ...(site.phone && { telephone: site.phone }),
    ...(isSet(site.address) && isSet(site.city) && { address: { "@type": "PostalAddress", streetAddress: site.address, addressLocality: site.city } }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Journey>
        <section className="relative flex min-h-[calc(100svh-4.25rem)] flex-col overflow-clip lg:h-[calc(100svh-4.25rem)] lg:min-h-[36rem]">
          <div className="overflow-clip px-4 pt-2 sm:px-8 lg:pt-9 rtl:lg:pt-2">
            <h1 className="poster enter text-white uppercase" style={{ "--n": t.hero.title.length } as CSSProperties}>{t.hero.title}</h1>
          </div>
          <Slot name="hero" first alt={t.hero.image} className="drop relative -mx-[12%] -my-6 min-h-60 flex-1 sm:-my-10 lg:absolute lg:end-[-3%] lg:bottom-[-13%] lg:m-0 lg:aspect-[5/4] lg:h-[96%]" />
          <div className="relative z-20 px-4 pb-6 sm:px-8 lg:mt-auto lg:max-w-[29rem] lg:pb-14">
            <p className="text-xl leading-snug text-white">{t.hero.text}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${lang}/join`} className="btn btn-gold min-h-14 px-8 text-lg max-sm:flex-1">{t.join}</Link>
              <Link href={`/${lang}#pricing`} className="btn btn-line min-h-14 px-6 text-lg">{t.hero.secondary}</Link>
            </div>
          </div>
        </section>

        <Programs t={t.programs} />

        <section id="pricing" className="overflow-clip pt-24 pb-20 lg:pt-36 lg:pb-32">
          <div className={wrap}>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 lg:mb-14">
              <h2 className="rise text-8xl text-white sm:text-[10rem]">{t.pricing.title}</h2>
              <p className="max-w-xs text-lg">{t.pricing.text}</p>
            </div>
            <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
              {yearly && (
                <Tilt max={3} className="lg:row-span-2">
                  <article className="on-light relative flex h-full flex-col justify-between bg-gold p-5 sm:p-8 lg:min-h-[42rem]">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-6xl sm:text-8xl">{t.pricing.plans.YEARLY}</h3>
                      <p className="bg-ink px-3 py-1.5 font-bold text-white">{t.pricing.best}</p>
                    </div>
                    <Slot name="card" className="relative -mx-6 -my-8 aspect-[5/4] sm:mx-auto sm:w-[34rem] sm:max-w-full" />
                    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                      <div>
                        <p className="font-head text-[clamp(5rem,19vw,8.5rem)] leading-[0.8] font-black whitespace-nowrap rtl:text-7xl rtl:leading-tight">{price(yearly.price)}</p>
                        <p className="mt-3 text-lg">{period(yearly)}</p>
                      </div>
                      <Link href={`/${lang}/join?plan=YEARLY`} className="btn btn-ink min-h-14 px-8 text-lg max-sm:w-full">{choose("YEARLY")}</Link>
                    </div>
                    <div className="mt-6 grid gap-1 border-t-2 border-ink pt-4">{saved > 0 && <p className="font-bold">{t.pricing.save.replace("{x}", price(saved))}</p>}<p>{t.pricing.referralNote}</p></div>
                  </article>
                </Tilt>
              )}
              {plans.filter((p) => p.code !== "YEARLY").map((p) => (
                <Tilt key={p.code} max={4}>
                  <article className="flex h-full flex-col justify-between gap-10 bg-steel p-5 sm:p-8">
                    <h3 className="text-5xl text-white">{t.pricing.plans[p.code]}</h3>
                    <div>
                      <p className="font-head text-8xl leading-[0.8] font-black whitespace-nowrap text-gold rtl:text-6xl rtl:leading-tight">{price(p.price)}</p>
                      <p className="mt-3 mb-6">{period(p)}</p>
                      <Link href={`/${lang}/join?plan=${p.code}`} className="btn btn-line min-h-12 w-full">{choose(p.code)}</Link>
                    </div>
                  </article>
                </Tilt>
              ))}
            </div>
          </div>
        </section>
      </Journey>

      <section id="referral" className="overflow-clip bg-steel">
        <div className={`${wrap} py-20 lg:py-32`}>
          <p aria-hidden="true" className="rise font-head text-[27vw] leading-[0.8] font-black whitespace-nowrap text-gold xl:text-[22rem] rtl:text-[17vw] rtl:leading-[1.1] rtl:xl:text-[14rem]">{t.referral.extra}</p>
          <h2 className="mt-8 max-w-4xl text-5xl text-white sm:text-7xl">{t.referral.title}</h2>
          <ol className="mt-14 grid gap-x-10 gap-y-9 md:grid-cols-3">
            {t.referral.steps.map(([title, text], i) => (
              <li key={title} className="border-t-2 border-fog pt-4"><h3 className="mb-2 text-4xl text-white">{i + 1}. {title}</h3><p className="text-lg">{text}</p></li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-2xl"><p className="text-xl font-bold text-white">{t.referral.conditionTitle}{lang === "fr" ? "\u00a0:" : ":"} {t.referral.condition}</p><p className="mt-2 text-lg">{t.referral.more}</p></div>
            <Link className="btn btn-gold min-h-14 px-8 text-lg" href={`/${lang}/join?plan=YEARLY`}>{t.join}</Link>
          </div>
        </div>
      </section>

      <section id="schedule" className="on-light bg-fog">
        <div className={`${wrap} py-20 lg:py-32`}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h2 className="rise text-6xl sm:text-8xl">{t.schedule.title}</h2>
            {isExample && <p className="bg-ink px-3 py-1.5 text-white">{t.schedule.example}</p>}
          </div>
          <table className="w-full table-fixed border-collapse max-lg:hidden">
            <thead><tr className="border-b-4 border-ink"><td className="w-20" />{t.schedule.days.map((d) => <th key={d} scope="col" className="py-3 text-start font-head text-2xl font-black">{d}</th>)}</tr></thead>
            <tbody>
              {times.map((time) => (
                <tr key={time} className="border-b border-ink/40">
                  <th scope="row" className="py-1 text-start font-bold tabular-nums">{time}</th>
                  {t.schedule.days.map((d, i) => {
                    const c = classes.find((x) => x.day === i && x.time === time);
                    return <td key={d} className="h-16 py-1 pe-1">{c && <span className="flex h-full items-center bg-ink px-3 font-bold text-white">{t.schedule.classes[c.key]}</span>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="border-t-4 border-ink lg:hidden">
            {t.schedule.days.map((d, i) => {
              const list = classes.filter((c) => c.day === i);
              return (
                <div key={d} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-ink/40 py-3">
                  <dt className="font-head text-2xl leading-tight font-black">{d}</dt>
                  <dd className="grid gap-1">{list.length ? list.map((c) => <span key={c.time}><b className="inline-block w-14 tabular-nums">{c.time}</b> {t.schedule.classes[c.key]}</span>) : t.schedule.none}</dd>
                </div>
              );
            })}
          </dl>

          <div id="coaches" className="mt-24 lg:mt-36">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3"><h2 className="rise text-6xl sm:text-8xl">{t.coaches.title}</h2><p className="text-lg">{t.coaches.text}</p></div>
            <div className="grid gap-4 md:grid-cols-3">
              {t.coaches.list.map(([role, focus]) => (
                <Tilt key={role}>
                  <article className="flex h-full flex-col justify-between gap-16 bg-ink p-6 text-fog lg:min-h-80 lg:p-8">
                    <p className="text-mute">{t.coaches.placeholder}</p>
                    <div><h3 className="mb-3 text-5xl text-white lg:text-6xl">{role}</h3><p className="text-lg">{focus}</p></div>
                  </article>
                </Tilt>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="gallery">
        <div className={`${wrap} grid items-end gap-x-16 gap-y-10 py-20 lg:grid-cols-[1.2fr_1fr] lg:py-32`}>
          <figure>
            <Image src="/images/facade.webp" alt={t.gallery.items.facade} width={736} height={546} sizes="(min-width: 64rem) 46rem, 100vw" className="w-full" />
            <figcaption className="mt-3 text-mute">{t.gallery.note}</figcaption>
          </figure>
          <div className="max-lg:order-first">
            <h2 className="rise mb-8 text-8xl text-white sm:text-9xl">{t.gallery.title}</h2>
            <dl>
              {t.programs.facilities.map(([name, text]) => <div key={name} className="grid gap-x-6 border-t border-seam py-4 sm:grid-cols-[10rem_1fr]"><dt className="text-lg font-bold text-white">{name}</dt><dd className="text-lg">{text}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <section id="faq" className="bg-steel">
        <div className={`${wrap} grid gap-x-16 gap-y-10 py-20 lg:grid-cols-[1fr_1.4fr] lg:py-32`}>
          <h2 className="rise self-start text-6xl text-white sm:text-8xl">{t.faq.title}</h2>
          <dl>
            {t.faq.items.map(([q, a]) => <div key={q} className="border-t border-[#5b5f65] py-6"><dt className="mb-1 text-xl font-bold text-white">{q}</dt><dd className="max-w-prose text-lg">{a}</dd></div>)}
          </dl>
          <figure id="testimonials" className="border-t-2 border-fog pt-6 lg:col-span-2 lg:mt-10">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2"><h2 className="text-3xl text-white">{t.testimonials.title}</h2><p className="bg-ink px-3 py-1 text-white">{t.testimonials.badge}</p></div>
            <blockquote className="mt-4 max-w-4xl text-xl">{t.testimonials.text}</blockquote>
            <figcaption className="mt-1">{t.testimonials.author}</figcaption>
          </figure>
        </div>
      </section>

      <section id="contact" className="on-light bg-fog">
        <div className="mx-auto grid max-w-[96rem] gap-x-16 gap-y-10 pt-20 sm:px-8 sm:pb-20 lg:grid-cols-2 lg:py-32">
          <div className="flex flex-col px-4 sm:px-0">
            <h2 className="rise text-8xl sm:text-9xl">{t.contact.title}</h2>
            <p className="mt-6 text-xl">{t.contact.text}</p>
            <address className="mt-2 grid gap-1 text-xl font-bold not-italic">
              <span>{site.address}, {site.city}</span>
              {site.phone && <a dir="ltr" className="justify-self-start underline underline-offset-4" href={`tel:${site.phone}`}>{site.phone}</a>}
            </address>
            {site.mapQuery && (
              <>
                <a className="btn btn-ink mt-6 self-start" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapQuery)}`}>{t.contact.directions}</a>
                <iframe title={t.contact.map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-8 min-h-72 w-full flex-1 border-0" src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&hl=${lang}&output=embed`} />
              </>
            )}
          </div>
          <div className="bg-ink p-5 text-fog sm:p-9 [&_:focus-visible]:outline-gold"><h3 className="mb-6 text-5xl text-white">{t.contact.formTitle}</h3><ContactForm form={t.form} errors={t.errors} contact={t.contact} /></div>
        </div>
      </section>
    </>
  );
}
