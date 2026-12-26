"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Component, useEffect, useState, type ReactNode } from "react";
import type { Dictionary, Lang } from "@/content";
import { Crest } from "@/components/logo";

const HeroCanvas = dynamic(() => import("@/components/three/hero-canvas"), { ssr: false });

/** Weak phones, data savers, reduced motion and browsers without WebGL 2 keep the picture. */
function canRun3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (nav.connection?.saveData || /2g|3g/.test(nav.connection?.effectiveType ?? "")) return false;
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return false;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!gl;
}

class Fallback extends Component<{ children: ReactNode; onError: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function Hero({ t, join, lang }: { t: Dictionary["hero"]; join: string; lang: Lang }) {
  const [mode, setMode] = useState<"picture" | "loading" | "live">("picture");

  // three.js is only requested after the page has finished loading and the browser is idle.
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => { if (canRun3D()) setMode((m) => (m === "picture" ? "loading" : m)); };
    const onChange = () => (reduced.matches ? setMode("picture") : start());
    let idle = 0;
    const schedule = () => {
      idle = "requestIdleCallback" in window ? window.requestIdleCallback(start, { timeout: 2500 }) : (globalThis.setTimeout(start, 600) as unknown as number);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    reduced.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("load", schedule);
      reduced.removeEventListener("change", onChange);
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle); else clearTimeout(idle);
    };
  }, []);

  const stop = () => setMode("picture");

  return (
    <section className="stone relative flex flex-col overflow-hidden lg:h-[calc(100svh-4.25rem)] lg:max-h-[58rem] lg:min-h-[40rem]">
      {/* The black panel over the entrance, with the crest at each end. */}
      <div className="relative z-10 border-b-4 border-black bg-linear-to-b from-[#26282b] to-[#17181a] shadow-[0_14px_24px_#0007]">
        <div className="mx-auto flex max-w-[90rem] items-center justify-center gap-[3vw] px-4 pt-5 pb-6 sm:pt-7 sm:pb-8 rtl:pt-2">
          <Crest className="hidden h-[clamp(4rem,9vw,8.5rem)] shrink-0 drop-shadow-[4px_5px_0_#846300] md:block" />
          <h1 className="sign-letters text-center text-[clamp(3.6rem,19vw,7rem)] leading-[0.95] uppercase md:text-[clamp(5rem,12.2vw,11.5rem)] md:whitespace-nowrap rtl:leading-[1.15] rtl:md:text-[clamp(4rem,9.5vw,9rem)]">{t.title}</h1>
          <Crest className="hidden h-[clamp(4rem,9vw,8.5rem)] shrink-0 drop-shadow-[4px_5px_0_#846300] md:block" />
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-7xl flex-1 sm:px-8 lg:flex lg:items-end">
        {/* The door: black steel, four bright strips and a long handle. */}
        <div aria-hidden="true" className="absolute end-[6%] top-0 bottom-0 w-[46%] border-x-[10px] border-[#8b8f93] bg-[#141517] shadow-[inset_0_18px_30px_#000,6px_0_18px_#0005] lg:w-[34%]">
          <div className="grid h-full grid-rows-5">
            {[0, 1, 2, 3, 4].map((i) => <div key={i} className="border-[#c9ccd0] bg-linear-to-b from-[#2c2e32] to-[#17181a] not-last:border-b-3" />)}
          </div>
          <div className="absolute start-3 top-[34%] h-[36%] w-2 rounded-full bg-linear-to-r from-[#777b80] via-[#f1f2f3] to-[#777b80]" />
        </div>

        <div className="relative order-2 h-[44svh] min-h-72 lg:absolute lg:inset-y-0 lg:end-[4%] lg:h-auto lg:w-[62%]">
          <div aria-hidden="true" className="absolute inset-x-[12%] bottom-[4%] h-[16%] bg-[radial-gradient(closest-side,#0009,transparent)]" />
          <Image src="/images/dumbbell.webp" alt={t.image} fill preload sizes="(min-width: 64rem) 60vw, 100vw"
            className={`object-contain transition-opacity duration-500 ${mode === "live" ? "opacity-0" : ""}`} />
          {mode !== "picture" && (
            <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-500 ${mode === "live" ? "" : "opacity-0"}`}>
              <Fallback onError={stop}><HeroCanvas onReady={() => setMode("live")} onTooSlow={stop} /></Fallback>
            </div>
          )}
        </div>

        <div className="relative bg-ink p-5 sm:p-7 lg:mb-12 lg:w-[25rem] lg:shadow-[0_10px_30px_#0008]">
          <p className="text-lg text-white sm:text-xl">{t.text}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/${lang}/join`} className="btn btn-gold min-h-13 flex-1 px-6 text-lg">{join}</Link>
            <Link href={`/${lang}#pricing`} className="btn btn-line min-h-13 px-5">{t.secondary}</Link>
          </div>
        </div>
      </div>
      {/* The granite step. */}
      <div aria-hidden="true" className="relative h-5 border-t-2 border-[#d9dadc] bg-[#55585c]" />
    </section>
  );
}
