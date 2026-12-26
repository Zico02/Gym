"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getDictionary, isLang } from "@/content";

export default function NotFound() {
  const { lang = "fr" } = useParams<{ lang: string }>();
  const t = getDictionary(lang);
  return (
    <div className="mx-auto max-w-7xl px-4 py-28 sm:px-8">
      <h1 className="mb-4 text-6xl text-white sm:text-8xl">{t.notFound.title}</h1>
      <p className="mb-8 text-xl">{t.notFound.text}</p>
      <Link className="btn btn-gold" href={`/${isLang(lang) ? lang : "fr"}`}>{t.form.back}</Link>
    </div>
  );
}
