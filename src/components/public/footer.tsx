import Link from "next/link";
import type { Dictionary, Lang } from "@/content";
import { site } from "@/lib/site";

export function Footer({ lang, t }: { lang: Lang; t: Dictionary }) {
  return (
    <footer className="overflow-clip">
      <div className="mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-6 px-4 pt-12 pb-10 sm:px-8">
        <p>{site.address}, {site.city}</p>
        {site.phone && <a dir="ltr" href={`tel:${site.phone}`}>{site.phone}</a>}
        <Link href={`/${lang}/join`} className="btn btn-line">{t.join}</Link>
      </div>
      <Link href={`/${lang}`} aria-label={site.name} dir="ltr" className="block text-center font-head leading-[0.72] font-black whitespace-nowrap text-steel transition-colors duration-300 hover:text-gold" style={{ fontSize: `${96 / (site.name.length * 0.435)}vw` }}>{site.name}</Link>
    </footer>
  );
}
