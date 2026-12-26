"use client";

import { useParams } from "next/navigation";
import { getDictionary } from "@/content";

export default function PublicError({ reset }: { error: Error; reset: () => void }) {
  const { failure } = getDictionary(useParams<{ lang: string }>().lang ?? "fr");
  return (
    <div className="mx-auto max-w-7xl px-4 py-28 sm:px-8">
      <h1 className="mb-4 text-6xl text-white">{failure.title}</h1>
      <p className="mb-8 text-xl">{failure.text}</p>
      <button className="btn btn-gold" onClick={reset}>{failure.retry}</button>
    </div>
  );
}
