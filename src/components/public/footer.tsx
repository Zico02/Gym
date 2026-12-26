import Link from "next/link";
import { Logo } from "@/components/logo";
import type { Dictionary, Lang } from "@/content";
import { site } from "@/lib/site";

export function Footer({ lang, t }: { lang: Lang; t: Dictionary }) {
  return (
    <footer className="border-t border-seam">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 pt-10 pb-28 sm:px-8">
        <Link href={`/${lang}`}><Logo /></Link>
        <p>{site.address}, {site.city}</p>
        {site.phone && <a dir="ltr" href={`tel:${site.phone}`}>{site.phone}</a>}
        <Link href={`/${lang}/join`} className="btn btn-line">{t.join}</Link>
      </div>
    </footer>
  );
}
