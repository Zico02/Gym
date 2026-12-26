import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/public/forms";
import { Hero } from "@/components/public/hero";
import { SteelLine, Tilt } from "@/components/public/motion";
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
const h2 = "text-5xl text-white sm:text-7xl";
const isSet = (value: string) => !!value && !value.startsWith("[");

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const plans = await getPlans();
  const price = (n: number) => formatMoney(n, lang);
  const monthly = plans.find((p) => p.code === "MONTHLY")?.price ?? 0;
  const gallery = t.gallery.items;

  const jsonLd = {
    "@context": "https://schema.org", "@type": "ExerciseGym", name: site.name, url: `${site.url}/${lang}`, image: `${site.url}/images/facade.webp`,
    ...(site.phone && { telephone: site.phone }),
    ...(isSet(site.address) && isSet(site.city) && { address: { "@type": "PostalAddress", streetAddress: site.address, addressLocality: site.city } }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero t={t.hero} join={t.join} lang={lang} />

      <section id="programs" className={`${wrap} py-20 lg:py-32`}>
        <div className="mb-14 max-w-3xl"><h2 className={h2}>{t.programs.title}</h2><p className="mt-5 text-xl">{t.programs.text}</p></div>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          {([[t.programs.facilitiesTitle, t.programs.facilities], [t.programs.programsTitle, t.programs.programs]] as const).map(([title, items]) => (
            <div key={title}>
              <h3 className="mb-4 text-3xl text-white">{title}</h3>
              <SteelLine />
              <dl>
                {items.map(([name, text]) => (
                  <div key={name} className="grid gap-x-6 gap-y-1 border-b border-seam py-5 sm:grid-cols-[11rem_1fr]">
                    <dt className="text-lg font-bold text-white">{name}</dt><dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="bg-steel py-20 lg:py-32">
        <div className={wrap}>
          <div className="mb-14 max-w-3xl"><h2 className={h2}>{t.pricing.title}</h2><p className="mt-5 text-xl">{t.pricing.text}</p></div>
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.45fr)]">
            {plans.map((p) => {
              const best = p.code === "YEARLY";
              const saved = monthly * 12 - p.price;
              return (
                <Tilt key={p.code} className={best ? "max-lg:order-first" : ""}>
                  <article className={`flex h-full flex-col rounded-sm p-7 ${best ? "bg-gold text-ink sm:p-9" : "bg-ink"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className={`text-3xl ${best ? "" : "text-white"}`}>{t.pricing.plans[p.code]}</h3>
                      {best && <p className="rounded-sm bg-ink px-3 py-1 font-bold text-white">{t.pricing.best}</p>}
                    </div>
                    <p className="mt-8 mb-1">
                      <span className={`font-head leading-none font-black ${best ? "text-[clamp(2.75rem,14vw,4.5rem)] sm:text-8xl lg:text-6xl xl:text-8xl rtl:xl:text-7xl" : "text-6xl text-gold lg:text-5xl xl:text-6xl"}`}>{price(p.price)}</span>
                    </p>
                    <p className="font-medium">{t.pricing.period[p.code]}</p>
                    <div className="mt-6 mb-9 grid gap-2">
                      {p.months > 1 && <p>{t.pricing.perMonth.replace("{x}", price(Math.round(p.price / p.months)))}</p>}
                      {best && saved > 0 && <p className="font-bold">{t.pricing.save.replace("{x}", price(saved))}</p>}
                      {best && <p>{t.pricing.referralNote}</p>}
                    </div>
                    <Link href={`/${lang}/join?plan=${p.code}`} className={`btn mt-auto ${best ? "min-h-13 bg-ink text-lg text-white hover:bg-black focus-visible:outline-ink" : "btn-line"}`}>
                      {t.pricing.choose.replace("{x}", lang === "fr" ? t.pricing.plans[p.code].toLowerCase() : t.pricing.plans[p.code])}
                    </Link>
                  </article>
                </Tilt>
              );
            })}
          </div>
        </div>
      </section>

      <section id="referral" className={`${wrap} py-20 lg:py-32`}>
        <h2 className="max-w-5xl text-5xl text-white sm:text-7xl lg:text-8xl">{t.referral.title}</h2>
        <SteelLine className="mt-12" />
        <ol className="grid md:grid-cols-3">
          {t.referral.steps.map(([title, text], i) => (
            <li key={title} className="flex gap-5 border-seam py-8 max-md:border-b md:border-e md:px-7 md:first:ps-0 md:last:border-e-0">
              <span aria-hidden="true" className="font-head text-7xl leading-[0.8] font-black text-gold">{i + 1}</span>
              <div><h3 className="mb-2 text-2xl text-white">{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
        <div className="panel mt-6 grid gap-x-10 gap-y-4 border-s-4 border-gold p-6 sm:p-8 lg:grid-cols-[auto_1fr_auto] lg:items-center">
          <h3 className="text-3xl text-white">{t.referral.conditionTitle}</h3>
          <div><p className="text-lg font-bold text-white">{t.referral.condition}</p><p className="mt-1">{t.referral.more}</p></div>
          <Link className="btn btn-gold" href={`/${lang}/join?plan=YEARLY`}>{t.join}</Link>
        </div>
      </section>

      <section id="coaches" className={`${wrap} pb-20 lg:pb-32`}>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-5"><h2 className={h2}>{t.coaches.title}</h2><p className="text-xl">{t.coaches.text}</p></div>
        <div className="grid gap-5 sm:grid-cols-3">
          {t.coaches.list.map(([role, focus]) => (
            <Tilt key={role}>
              <article className="panel h-full overflow-hidden">
                <div className="relative grid aspect-[4/3] place-items-end bg-seam sm:aspect-[4/5]">
                  <svg viewBox="0 0 200 200" className="mx-auto w-4/5 text-steel" fill="currentColor" aria-hidden="true"><circle cx="100" cy="62" r="34" /><path d="M20 200c0-58 30-88 80-88s80 30 80 88z" /></svg>
                  <p className="absolute start-3 top-3 rounded-sm bg-ink px-2.5 py-1 text-sm">{t.coaches.placeholder}</p>
                </div>
                <div className="p-5"><h3 className="mb-1 text-2xl text-white">{role}</h3><p>{focus}</p></div>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      <section id="schedule" className="bg-steel py-20 lg:py-32">
        <div className={wrap}>
          <h2 className={h2}>{t.schedule.title}</h2>
          {isExample && <p className="mt-5 text-xl">{t.schedule.example}</p>}
          <SteelLine className="mt-12" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-7">
            {t.schedule.days.map((day, i) => {
              const list = classes.filter((c) => c.day === i);
              return (
                <li key={day} className="border-seam py-5 max-lg:border-b sm:pe-4 lg:border-e lg:px-4 lg:first:ps-0 lg:last:border-e-0">
                  <h3 className="mb-4 text-2xl text-white">{day}</h3>
                  {list.length ? (
                    <ul className="grid gap-3">
                      {list.map((c) => <li key={c.time}><time dateTime={c.time} className="block font-bold text-white tabular-nums">{c.time}</time>{t.schedule.classes[c.key]}</li>)}
                    </ul>
                  ) : <p className="text-mute">{t.schedule.none}</p>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="gallery" className={`${wrap} py-20 lg:py-32`}>
        <div className="mb-12 max-w-3xl"><h2 className={h2}>{t.gallery.title}</h2><p className="mt-5 text-xl">{t.gallery.note}</p></div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:grid-rows-2">
          {([
            ["facade", "/images/facade.webp", "col-span-2 lg:row-span-2 aspect-[4/3] lg:aspect-auto"],
            ["plates", "/images/plates.webp", "aspect-square"],
            ["kettlebell", "/images/kettlebell.webp", "aspect-square"],
            ["barbell", "/images/barbell.webp", "col-span-2 aspect-[2/1]"],
          ] as const).map(([key, src, shape]) => (
            <div key={key} className={`relative overflow-hidden rounded-sm bg-steel ${shape}`}>
              <Image src={src} alt={gallery[key]} fill sizes={key === "plates" || key === "kettlebell" ? "(min-width: 64rem) 25vw, 50vw" : "(min-width: 64rem) 50vw, 100vw"} className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      <section id="testimonials" className={`${wrap} pb-20 lg:pb-32`}>
        <h2 className={h2}>{t.testimonials.title}</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-sm border-2 border-dashed border-seam p-6">
              <p className="mb-5 inline-block rounded-sm bg-seam px-2.5 py-1 text-sm text-white">{t.testimonials.badge}</p>
              <p className="text-lg">{t.testimonials.text}</p>
              <p className="mt-5 text-mute">{t.testimonials.author}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="bg-steel py-20 lg:py-32">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.6fr]`}>
          <h2 className={h2}>{t.faq.title}</h2>
          <div>
            <SteelLine />
            {t.faq.items.map(([q, a]) => (
              <details key={q} className="group border-b border-seam">
                <summary className="flex min-h-11 list-none items-center justify-between gap-5 py-5 text-lg font-bold text-white [&::-webkit-details-marker]:hidden">
                  {q}<span aria-hidden="true" className="text-3xl leading-none text-gold group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-2xl pb-6 text-lg">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className={`${wrap} py-20 lg:py-32`}>
        <div className="mb-12 max-w-3xl"><h2 className={h2}>{t.contact.title}</h2><p className="mt-5 text-xl">{t.contact.text}</p></div>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-steel">
              {site.mapQuery
                ? <iframe title={t.contact.map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&hl=${lang}&output=embed`} />
                : <Image src="/images/facade.webp" alt={gallery.facade} fill sizes="(min-width: 64rem) 55vw, 100vw" className="object-cover" />}
            </div>
            <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4 [&_dt]:text-mute">
              <div><dt>{t.contact.address}</dt><dd className="text-lg text-white">{site.address}, {site.city}</dd></div>
              {site.phone && <div><dt>{t.contact.phone}</dt><dd className="text-lg text-white"><a dir="ltr" href={`tel:${site.phone}`}>{site.phone}</a></dd></div>}
              {site.mapQuery && <div><a className="btn btn-line" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapQuery)}`}>{t.contact.directions}</a></div>}
            </dl>
          </div>
          <div><h3 className="mb-6 text-3xl text-white">{t.contact.formTitle}</h3><ContactForm form={t.form} errors={t.errors} contact={t.contact} /></div>
        </div>
      </section>
    </>
  );
}
