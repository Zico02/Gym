"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Dictionary } from "@/content";

const Traveller = dynamic(() => import("@/components/three/traveller"), { ssr: false });
const Live = createContext(false);

/** Weak phones, data savers, reduced motion and browsers without WebGL 2 keep the pictures. */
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

/** Wraps the sections the dumbbell travels through. */
export function Journey({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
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
    <Live value={mode === "live"}>
      <div ref={root}>{children}</div>
      {mode !== "picture" && <Fallback onError={stop}><Traveller root={root} live={mode === "live"} onReady={() => setMode("live")} onTooSlow={stop} /></Fallback>}
    </Live>
  );
}

/** A place the dumbbell stops at. Without 3D it simply holds the picture. */
export function Slot({ name, alt = "", className, step, first = false }: { name: "hero" | "stage" | "card"; alt?: string; className: string; step?: number; first?: boolean }) {
  const live = useContext(Live);
  return (
    <div data-slot={name} data-step={step} className={className}>
      <Image src="/images/dumbbell.webp" alt={alt} fill preload={first} sizes="(min-width: 64rem) 70vw, 120vw" className={`object-contain ${live ? "opacity-0" : ""}`} />
    </div>
  );
}

const FLOOD = 0.4; // screens of scroll before the first program
const STEP = 0.75; // screens of scroll per program

/** Pinned scene: light floods out from behind the dumbbell, then each program takes the whole screen. */
export function Programs({ t }: { t: Dictionary["programs"] }) {
  const section = useRef<HTMLElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const count = t.programs.length;

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!section.current || !light.current) return;
      const vh = window.innerHeight;
      const top = section.current.getBoundingClientRect().top;
      const flood = Math.min(1, Math.max(0, (vh * 0.3 - top) / (vh * 0.65)));
      const slot = section.current.querySelector("[data-slot]")!.getBoundingClientRect();
      const centre = `${slot.left + slot.width / 2}px ${slot.top + slot.height / 2 - light.current.getBoundingClientRect().top}px`;
      light.current.style.clipPath = reduced.matches || flood === 1 ? "none" : `circle(${flood * flood * 145}vmax at ${centre})`;
      setStep(Math.min(count - 1, Math.max(0, Math.floor((-top / vh - FLOOD) / STEP))));
    };
    const ask = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    reduced.addEventListener("change", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      reduced.removeEventListener("change", ask);
    };
  }, [count]);

  return (
    <section id="programs" ref={section} data-pin="" className="on-light relative motion-safe:h-(--h)" style={{ "--h": `${(1 + FLOOD + STEP * count) * 100}svh` } as CSSProperties}>
      <div className="overflow-clip motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-reduce:relative">
        <div ref={light} className="absolute inset-0 bg-fog" />
        <div className="relative flex h-full flex-col px-4 pt-22 pb-8 sm:px-8 lg:pb-12">
          <div className="flex items-baseline justify-between gap-6">
            <h2 className="text-3xl sm:text-4xl">{t.title}</h2>
            <p aria-hidden="true" dir="ltr" className="font-head text-3xl font-black tabular-nums sm:text-4xl motion-reduce:hidden">{step + 1}/{count}</p>
          </div>
          <Slot name="stage" step={step} className="absolute inset-x-[-14%] top-[30%] bottom-[14%] motion-reduce:hidden sm:start-[14%] sm:end-[-8%] lg:start-[27%] lg:top-[25%] lg:bottom-[-9%] rtl:lg:top-[30%] rtl:lg:bottom-[-12%]" />
          <ul className="contents motion-reduce:mt-8 motion-reduce:grid motion-reduce:gap-8">
            {t.programs.map(([name, text], i) => (
              <li key={name} className="flex-col justify-between transition-opacity duration-300 motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-x-4 motion-safe:top-27 lg:motion-safe:top-32 motion-safe:bottom-8 motion-safe:flex sm:motion-safe:inset-x-8 lg:motion-safe:bottom-12"
                style={{ opacity: i === step ? 1 : 0 }}>
                <div className="overflow-clip pt-7 lg:pt-10">
                  <h3 className="program uppercase motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ "--n": name.length, transform: `translateY(${i === step ? 0 : i < step ? -60 : 60}%)` } as CSSProperties}>{name}</h3>
                </div>
                <p className="max-w-[17rem] text-lg leading-snug font-medium sm:max-w-xs sm:text-xl motion-reduce:max-w-xl">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
