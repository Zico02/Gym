"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState, type RefObject } from "react";
import { MathUtils, NeutralToneMapping, type Group } from "three";
import { Dumbbell } from "./dumbbell";
import { Studio } from "./studio";

/** Also the pose of the still picture, so the switch from picture to 3D is not noticeable. */
export const POSE = { x: 0.16, y: -0.62, z: 0.42 };
export const CAMERA = { position: [0, 0, 8.3] as [number, number, number], fov: 28 };
const ASPECT = 1000 / 800;
const TURN = Math.PI * 2;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);

/** Where `object-contain` would put the picture inside a slot. */
function place(slot: Element) {
  const r = slot.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: Math.min(r.width, r.height * ASPECT) };
}
type Place = ReturnType<typeof place>;
const mix = (a: Place, b: Place, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t });

/**
 * One dumbbell for the whole page: hero, then the pinned programs, then the yearly card.
 * The canvas box itself is moved over the slots, so only a small area is ever drawn.
 */
function Moving({ root, box, width, onReady }: { root: RefObject<HTMLElement | null>; box: RefObject<HTMLDivElement | null>; width: number; onReady: () => void }) {
  const tilt = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const frames = useRef(0);
  const base = useRef(POSE.y);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, rawDelta) => {
    const find = (name: string) => root.current?.querySelector(`[data-slot="${name}"]`);
    const [hero, stage, card, pin] = [find("hero"), find("stage"), find("card"), root.current?.querySelector("[data-pin]")];
    if (!tilt.current || !spin.current || !box.current || !hero || !stage || !card || !pin) return;
    if (++frames.current === 3) onReady();
    const delta = Math.min(rawDelta, 0.05);
    const vh = window.innerHeight;
    const scene = pin.getBoundingClientRect();
    const toStage = ease(clamp(1 - scene.top / vh));
    const toCard = ease(clamp((vh - scene.bottom) / (vh * 0.8)));

    const at = mix(mix(place(hero), place(stage), toStage), place(card), toCard);
    box.current.style.transform = `translate3d(${at.x - width / 2}px, ${at.y - width / ASPECT / 2}px, 0) scale(${at.w / width})`;

    const s = spin.current.rotation;
    if (toStage < 0.02) {
      s.y += delta * 0.32;
      base.current = Math.ceil((s.y - POSE.y) / TURN) * TURN + POSE.y;
    } else {
      // Half a turn per program, so a lettered face always ends towards the visitor. Then whole turns onto the card.
      const step = Number((stage as HTMLElement).dataset.step ?? 0);
      s.y = MathUtils.damp(s.y, base.current + (toCard > 0.05 ? 2 * TURN : step * Math.PI), 4.5, delta);
    }
    const mouse = 1 - toCard;
    const t = tilt.current.rotation;
    t.x = MathUtils.damp(t.x, POSE.x + pointer.current.y * 0.22 * mouse, 4, delta);
    t.y = MathUtils.damp(t.y, pointer.current.x * 0.32 * mouse, 4, delta);
    t.z = MathUtils.damp(t.z, POSE.z - Math.sin(toStage * Math.PI) * 0.7 - Math.sin(toCard * Math.PI) * 0.7, 6, delta);
  });

  return (
    <group ref={tilt} rotation={[POSE.x, 0, POSE.z]}><group ref={spin} rotation-y={POSE.y}><Dumbbell /></group></group>
  );
}

export default function Traveller({ root, live, onReady, onTooSlow }: { root: RefObject<HTMLElement | null>; live: boolean; onReady: () => void; onTooSlow: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [dpr, setDpr] = useState(1.75);
  const [width, setWidth] = useState(0);
  const slow = useRef(0);

  // Only slow stretches count (about 2.5 s each), and never while the page is in the background.
  // The monitor's own fallback also counts good results, which would switch 3D off on fast computers.
  const onSlow = () => {
    if (document.visibilityState !== "visible") return;
    setDpr(1);
    if (++slow.current >= 3) onTooSlow();
  };

  useEffect(() => {
    const el = root.current!;
    // Drawn at its largest size, so it is only ever scaled down.
    const measure = () => setWidth(Math.round(Math.max(...[...el.querySelectorAll("[data-slot]")].map((s) => place(s).w))));
    measure();
    window.addEventListener("resize", measure);
    // Nothing is drawn once the journey has scrolled away.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, [root]);

  if (!width) return null;
  return (
    <div ref={box} aria-hidden="true" style={{ width, height: width / ASPECT, visibility: visible ? "visible" : "hidden" }}
      className={`pointer-events-none fixed top-0 left-0 z-10 will-change-transform ${live ? "" : "opacity-0"}`}>
      <Canvas frameloop={visible ? "always" : "never"} dpr={[1, dpr]} camera={CAMERA} resize={{ offsetSize: true, scroll: false }} style={{ pointerEvents: "none" }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping }}
        onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onTooSlow)}>
        <PerformanceMonitor onDecline={onSlow} />
        <Studio />
        <Moving root={root} box={box} width={width} onReady={onReady} />
      </Canvas>
    </div>
  );
}
