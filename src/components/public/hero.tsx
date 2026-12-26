"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Component, useEffect, useState, type ReactNode } from "react";
import type { Dictionary, Lang } from "@/content";
import { Push } from "./motion";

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
    <section className="relative overflow-hidden lg:h-[calc(100svh-4.25rem)] lg:max-h-[56rem] lg:min-h-[38rem]">
      {/* The black door of the gym: dark panels split by steel strips. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 grid h-[42svh] min-h-64 grid-rows-5 lg:h-full">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-linear-to-b from-[#232528] to-ink relative after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-linear-to-r after:from-[#4a4d52] after:via-[#a5a8ac] after:to-[#5a5d62] last:after:hidden lg:after:from-transparent lg:after:from-35% lg:after:via-65% rtl:after:bg-linear-to-l" />
        ))}
      </div>
      <div className="relative mx-auto flex h-full max-w-7xl flex-col px-4 sm:px-8 lg:justify-end">
        <div className="relative -mx-4 h-[42svh] min-h-64 sm:-mx-8 lg:absolute lg:-top-4 lg:-end-10 lg:mx-0 lg:h-[74%] lg:w-[58%]">
          <Image src="/images/dumbbell.webp" alt={t.image} fill preload sizes="(min-width: 64rem) 60vw, 100vw"
            className={`object-contain transition-opacity duration-500 ${mode === "live" ? "opacity-0" : ""}`} />
          {mode !== "picture" && (
            <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-500 ${mode === "live" ? "" : "opacity-0"}`}>
              <Fallback onError={stop}><HeroCanvas onReady={() => setMode("live")} onTooSlow={stop} /></Fallback>
            </div>
          )}
        </div>
        <div className="relative pb-12 lg:max-w-[58rem] lg:pb-16">
          <h1 className="text-[clamp(3.5rem,15vw,5.5rem)] text-white uppercase lg:text-[clamp(4.5rem,7.6vw,7.5rem)] lg:leading-[0.88] rtl:text-[clamp(2.75rem,11vw,4.5rem)] rtl:leading-[1.2] rtl:lg:text-[clamp(4rem,6.5vw,6.5rem)] rtl:lg:leading-[1.2]">
            <Push>{t.line1}</Push><Push delay={0.12}>{t.line2}</Push>
          </h1>
          <p className="mt-5 max-w-md text-lg sm:text-xl">{t.text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={`/${lang}/join`} className="btn btn-gold min-h-14 px-8 text-lg">{join}</Link>
            <Link href={`/${lang}#pricing`} className="btn btn-line min-h-14 bg-ink px-8 text-lg">{t.secondary}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
