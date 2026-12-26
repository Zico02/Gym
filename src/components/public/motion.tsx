"use client";

import { domAnimation, LazyMotion, m, MotionConfig, useMotionValue, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";

export const Motion = ({ children }: { children: ReactNode }) => (
  <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion>
);

/** The brushed-steel strip from the gym door. It slides across as its section comes into view. */
export const SteelLine = ({ className = "" }: { className?: string }) => (
  <m.div aria-hidden="true" className={`h-[3px] origin-left bg-linear-to-r from-[#8d9095] via-[#e8e9ea] to-[#6d7075] rtl:origin-right ${className}`}
    initial={{ scaleX: 0.15 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: "0px 0px -15% 0px" }}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
);

/** Headline line that is pushed up into place, once, on load. */
export const Push = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => (
  <m.span className="block" initial={{ y: 28 }} animate={{ y: 0 }} transition={{ delay, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>{children}</m.span>
);

const MAX = 6;

/** Subtle 3D tilt that follows a mouse. Touch and reduced motion leave the card flat. */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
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
          x.set(-((e.clientY - box.top) / box.height - 0.5) * 2 * MAX);
          y.set(((e.clientX - box.left) / box.width - 0.5) * 2 * MAX);
        }}>
        {children}
      </m.div>
    </div>
  );
}
