"use client";

import { domAnimation, LazyMotion, m, MotionConfig, useMotionValue, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";

export const Motion = ({ children }: { children: ReactNode }) => (
  <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion>
);

/** A loaded bar: one plate per month. The plates slide on when the bar comes into view. */
export function Bar({ months, bonus = false, className = "" }: { months: number; bonus?: boolean; className?: string }) {
  return (
    <m.div aria-hidden="true" className={`flex h-20 items-center ${className}`} initial="off" whileInView="on" viewport={{ once: true, amount: 0.6 }} transition={{ staggerChildren: 0.045 }}>
      <span className="h-4 w-6 rounded-s-xs bg-linear-to-b from-[#f1f2f3] via-[#9a9da2] to-[#5d6065]" />
      <span className="h-9 w-2.5 rounded-xs bg-linear-to-b from-[#f1f2f3] via-[#9a9da2] to-[#5d6065]" />
      {Array.from({ length: months + (bonus ? 1 : 0) }, (_, i) => {
        const gold = bonus && i === months;
        return (
          <m.span key={i} variants={{ off: { x: gold ? 56 : 18 }, on: { x: 0 } }} transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className={`ms-0.5 h-full w-[clamp(0.7rem,3.4vw,1rem)] rounded-[3px] border-x border-black/50 bg-linear-to-b ${gold ? "from-[#ffe27a] via-gold to-[#c99a00]" : "from-[#5b5e63] via-[#1f2022] to-[#0d0e0f]"}`} />
        );
      })}
      <span className="h-4 min-w-6 flex-1 rounded-e-xs bg-linear-to-b from-[#f1f2f3] via-[#9a9da2] to-[#5d6065]" />
    </m.div>
  );
}

const MAX = 6;

/** Subtle 3D tilt that follows a mouse. Touch and reduced motion leave the card flat. */
export function Tilt({ children, className = "", max = MAX }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 220, damping: 22 };
  const rotateX = useSpring(x, spring);
  const rotateY = useSpring(y, spring);
  const reset = () => { x.set(0); y.set(0); };
  return (
    <div className={`perspective-[900px] ${className}`}>
      <m.div ref={ref} style={{ rotateX, rotateY }} className="h-full transform-3d" onPointerLeave={reset}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const box = e.currentTarget.getBoundingClientRect();
          x.set(-((e.clientY - box.top) / box.height - 0.5) * 2 * max);
          y.set(((e.clientX - box.left) / box.width - 0.5) * 2 * max);
        }}>
        {children}
      </m.div>
    </div>
  );
}
