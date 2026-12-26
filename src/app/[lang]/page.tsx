import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/public/forms";
import { Hero } from "@/components/public/hero";
import { Bar, Tilt } from "@/components/public/motion";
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

const wrap = "mx-auto max-w-7xl px-4 sm:px-8";
const isSet = (value: string) => !!value && !value.startsWith("[");

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const plans = await getPlans();
  const price = (n: number) => formatMoney(n, lang);
  const monthly = plans.find((p) => p.code === "MONTHLY")?.price ?? 0;
  const gallery = t.gallery.items;
  const times = [...new Set(classes.map((c) => c.time))].sort();

  const jsonLd = {
    "@context": "https://schema.org", "@type": "ExerciseGym", name: site.name, url: `${site.url}/${lang}`, image: `${site.url}/images/facade.webp`,
    ...(site.phone && { telephone: site.phone }),
    ...(isSet(site.address) && isSet(site.city) && { address: { "@type": "PostalAddress", streetAddress: site.address, addressLocality: site.city } }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero t={t.hero} join={t.join} lang={lang} />

      <section id="programs" className="on-light bg-fog">
        <div className={`${wrap} grid gap-x-16 gap-y-12 py-16 lg:grid-cols-[1fr_20rem] lg:py-24`}>
          <div>
            <h2 className="text-4xl sm:text-5xl">{t.programs.title}</h2>
            <p className="mt-3 mb-8 text-lg">{t.programs.text}</p>
            <ul className="border-t-4 border-ink">
              {t.programs.programs.map(([name, text]) => (
                <li key={name} className="grid items-center gap-x-8 gap-y-1 border-b-2 border-ink py-4 md:grid-cols-[1.7fr_1fr]">
                  <h3 className="text-[clamp(2.75rem,6.2vw,4.75rem)] uppercase">{name}</h3>
                  <p className="text-lg">{text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="self-end bg-ink p-7 text-fog">
            <h3 className="mb-5 text-3xl text-white">{t.programs.facilitiesTitle}</h3>
            <dl className="grid gap-4">
              {t.programs.facilities.map(([name, text]) => <div key={name}><dt className="font-bold text-white">{name}</dt><dd>{text}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <section id="pricing" className="overflow-hidden py-16 lg:py-24">
        <div className={wrap}>
          <h2 className="text-7xl text-white sm:text-8xl lg:text-9xl">{t.pricing.title}</h2>
          <p className="mt-3 mb-10 text-lg">{t.pricing.text}</p>
        </div>
        <div className="mx-auto grid max-w-7xl gap-3 sm:px-8">
          {plans.map((p) => {
            const best = p.code === "YEARLY";
            const saved = monthly * 12 - p.price;
            return (
              <Tilt key={p.code} max={2}>
                <article className={`grid items-center gap-x-10 gap-y-5 px-4 sm:px-8 lg:grid-cols-[14rem_minmax(0,1fr)_auto] ${best ? "on-light bg-gold py-9 lg:py-12" : "bg-steel py-6"}`}>
                  <div>
                    <h3 className={best ? "text-6xl" : "text-4xl text-white"}>{t.pricing.plans[p.code]}</h3>
                    {best && <p className="mt-2 inline-block bg-ink px-3 py-1 font-bold text-white">{t.pricing.best}</p>}
                  </div>
                  <div className="min-w-0">
                    <Bar months={p.months} />
                    {best && <div className="mt-4 grid gap-1">{saved > 0 && <p className="font-bold">{t.pricing.save.replace("{x}", price(saved))}</p>}<p>{t.pricing.referralNote}</p></div>}
                  </div>
                  <div className="lg:w-80 lg:text-end">
                    <p className={`font-head leading-none font-black whitespace-nowrap ${best ? "text-7xl sm:text-8xl lg:text-[5.25rem] rtl:text-6xl rtl:sm:text-7xl rtl:lg:text-6xl" : "text-6xl text-gold"}`}>{price(p.price)}</p>
                    <p className="mt-1 mb-4">{t.pricing.period[p.code]}{p.months > 1 && `${lang === "ar" ? "،" : ","} ${t.pricing.perMonth.replace("{x}", price(Math.round(p.price / p.months)))}`}</p>
                    <Link href={`/${lang}/join?plan=${p.code}`} className={`btn ${best ? "btn-ink min-h-13 w-full text-lg" : "btn-line"}`}>
                      {t.pricing.choose.replace("{x}", lang === "fr" ? t.pricing.plans[p.code].toLowerCase() : t.pricing.plans[p.code])}
                    </Link>
                  </div>
                </article>
              </Tilt>
            );
          })}
        </div>
      </section>

      <section id="referral" className="stone py-12 lg:py-24">
        <div className="mx-auto max-w-7xl sm:px-8">
          <div className="bg-ink px-4 py-10 shadow-[0_12px_40px_#0009] sm:p-10 lg:p-14">
            <h2 className="max-w-4xl text-5xl text-white sm:text-6xl lg:text-7xl">{t.referral.title}</h2>
            <p className="mt-10 mb-2 font-bold text-white">{t.referral.yours}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Bar months={12} bonus className="sm:h-28" />
              <p className="font-head text-5xl leading-none font-black text-gold sm:text-7xl">{t.referral.extra}</p>
            </div>
            <ol className="mt-10 grid gap-x-10 gap-y-7 md:grid-cols-3">
              {t.referral.steps.map(([title, text], i) => (
                <li key={title}><h3 className="mb-2 text-3xl text-white">{i + 1}. {title}</h3><p>{text}</p></li>
              ))}
            </ol>
            <div className="on-light mt-10 flex flex-wrap items-center justify-between gap-5 bg-fog p-5 sm:p-7">
              <div className="max-w-3xl"><p className="text-lg font-bold">{t.referral.conditionTitle}{lang === "fr" ? " :" : ":"} {t.referral.condition}</p><p className="mt-1">{t.referral.more}</p></div>
              <Link className="btn btn-ink" href={`/${lang}/join?plan=YEARLY`}>{t.join}</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="schedule" className="on-light bg-fog">
        <div className={`${wrap} py-16 lg:py-24`}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h2 className="text-5xl sm:text-7xl">{t.schedule.title}</h2>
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

          <div id="coaches" className="mt-20 grid gap-x-10 gap-y-8 lg:mt-28 lg:grid-cols-[18rem_1fr]">
            <div><h2 className="text-5xl sm:text-7xl">{t.coaches.title}</h2><p className="mt-3 text-lg">{t.coaches.text}</p></div>
            <div className="grid gap-4 sm:grid-cols-3">
              {t.coaches.list.map(([role, focus]) => (
                <Tilt key={role}>
                  <article className="flex h-full flex-col bg-ink text-fog">
                    <div className="stone grid h-36 place-items-center sm:h-52" style={{ backgroundSize: "900px auto" }}><p className="bg-ink px-3 py-1.5 text-white">{t.coaches.placeholder}</p></div>
                    <div className="p-5"><h3 className="mb-1 text-3xl text-white">{role}</h3><p>{focus}</p></div>
                  </article>
                </Tilt>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="gallery" className="py-16 lg:py-24">
        <div className={wrap}>
          <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr] lg:grid-rows-[auto_1fr]">
            <div className="relative aspect-[4/3] lg:row-span-2 lg:aspect-auto lg:min-h-[32rem]"><Image src="/images/facade.webp" alt={gallery.facade} fill sizes="(min-width: 64rem) 50vw, 100vw" className="object-cover" /></div>
            <div className="pb-4 max-lg:order-first lg:ps-6"><h2 className="text-6xl text-white sm:text-8xl">{t.gallery.title}</h2><p className="mt-3 max-w-md text-lg">{t.gallery.note}</p></div>
            <div className="relative aspect-[12/7]"><Image src="/images/rack.webp" alt={gallery.rack} fill sizes="(min-width: 64rem) 50vw, 100vw" className="object-cover" /></div>
          </div>
          <figure id="testimonials" className="mt-16 border-t-4 border-steel pt-8 lg:mt-24">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2"><h2 className="text-3xl text-white">{t.testimonials.title}</h2><p className="bg-steel px-3 py-1 text-white">{t.testimonials.badge}</p></div>
            <blockquote className="mt-5 max-w-4xl font-head text-4xl leading-[1.05] font-black text-mute sm:text-6xl">{t.testimonials.text}</blockquote>
            <figcaption className="mt-4 text-lg text-mute">{t.testimonials.author}</figcaption>
          </figure>
        </div>
      </section>

      <section id="faq" className="bg-steel">
        <div className={`${wrap} py-16 lg:py-24`}>
          <h2 className="mb-10 text-5xl text-white sm:text-7xl">{t.faq.title}</h2>
          <dl className="gap-x-16 md:columns-2">
            {t.faq.items.map(([q, a]) => <div key={q} className="mb-8 break-inside-avoid"><dt className="mb-1 text-xl font-bold text-white">{q}</dt><dd className="max-w-prose text-lg">{a}</dd></div>)}
          </dl>
        </div>
      </section>

      <section id="contact" className="stone">
        <div className="mx-auto grid max-w-7xl gap-4 py-12 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div className="flex flex-col bg-ink shadow-[0_12px_40px_#0009]">
            <div className="p-6 sm:p-9">
              <h2 className="text-6xl text-white sm:text-8xl">{t.contact.title}</h2>
              <p className="mt-3 text-lg">{t.contact.text}</p>
              <address className="mt-6 grid gap-1 text-xl text-white not-italic">
                <span>{site.address}, {site.city}</span>
                {site.phone && <a dir="ltr" className="justify-self-start underline underline-offset-4" href={`tel:${site.phone}`}>{site.phone}</a>}
              </address>
              {site.mapQuery && <a className="btn btn-line mt-5" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapQuery)}`}>{t.contact.directions}</a>}
            </div>
            <div className="relative min-h-64 flex-1">
              {site.mapQuery
                ? <iframe title={t.contact.map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&hl=${lang}&output=embed`} />
                : <Image src="/images/facade.webp" alt={gallery.facade} fill sizes="(min-width: 64rem) 50vw, 100vw" className="object-cover object-[50%_20%]" />}
            </div>
          </div>
          <div className="bg-ink p-6 shadow-[0_12px_40px_#0009] sm:p-9"><h3 className="mb-6 text-4xl text-white">{t.contact.formTitle}</h3><ContactForm form={t.form} errors={t.errors} contact={t.contact} /></div>
        </div>
      </section>
    </>
  );
}
