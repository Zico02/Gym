"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/logo";
import { getDictionary, languages, type Dictionary, type Lang } from "@/content";

export function LanguageLinks({ lang, label, onPick }: { lang: Lang; label: string; onPick?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="flex">
      {languages.map((l) => (
        <Link key={l} href={path.replace(/^\/[^/]+/, `/${l}`)} hrefLang={l} lang={l} onClick={onPick} aria-label={getDictionary(l).name} aria-current={l === lang ? "true" : undefined}
          className="grid size-11 place-items-center text-mute hover:text-white aria-[current=true]:font-bold aria-[current=true]:text-white">
          {l === "ar" ? "ع" : l.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}

export function Header({ lang, nav, join }: { lang: Lang; nav: Dictionary["nav"]; join: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const links = (["programs", "pricing", "referral", "coaches", "schedule", "contact"] as const).map((k) => ({ href: `/${lang}#${k}`, label: nav[k] }));

  useEffect(() => {
    const wide = matchMedia("(min-width: 72rem)");
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-seam bg-ink">
      <div className="mx-auto flex h-17 max-w-7xl items-center gap-6 px-4 sm:px-8">
        <Link href={`/${lang}`} className="shrink-0"><Logo /></Link>
        <nav aria-label={nav.main} className="ms-auto hidden gap-1 nav:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className="flex min-h-11 items-center px-2 font-medium whitespace-nowrap xl:px-3 hover:text-white hover:underline hover:underline-offset-8">{l.label}</Link>)}
        </nav>
        <div className="hidden nav:block"><LanguageLinks lang={lang} label={nav.language} /></div>
        <Link href={`/${lang}/join`} className="btn btn-gold whitespace-nowrap max-nav:ms-auto max-xs:hidden">{join}</Link>
        <button type="button" className="btn btn-line max-xs:ms-auto nav:hidden" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>{nav.menu}</button>
      </div>
      <dialog ref={menu} aria-label={nav.menu} className="m-0 h-dvh max-h-none w-full max-w-none bg-ink p-4 sm:p-8">
        <div className="flex items-center justify-between"><Logo /><button type="button" className="btn btn-line" onClick={close}>{nav.close}</button></div>
        <nav aria-label={nav.main} className="my-8 grid">
          {links.map((l) => <Link key={l.href} href={l.href} onClick={close} className="border-b border-seam py-3 font-head text-4xl leading-tight font-black text-white">{l.label}</Link>)}
        </nav>
        <div className="flex items-center justify-between gap-4">
          <LanguageLinks lang={lang} label={nav.language} onPick={close} />
          <Link href={`/${lang}/join`} onClick={close} className="btn btn-gold">{join}</Link>
        </div>
      </dialog>
    </header>
  );
}
