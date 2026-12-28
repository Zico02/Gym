"use client";

import { domAnimation, LazyMotion, m, MotionConfig, useMotionValue, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";

export const Motion = ({ children }: { children: ReactNode }) => (
  <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion>
);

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
