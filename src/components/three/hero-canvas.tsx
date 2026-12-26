"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { MathUtils, NeutralToneMapping, type Group, type PerspectiveCamera } from "three";
import { Dumbbell } from "./dumbbell";
import { Studio } from "./studio";

/** Also the pose of the static image, so the switch from picture to 3D is not noticeable. */
export const POSE = { x: 0.16, y: -0.62, z: 0.42 };
export const CAMERA = { position: [0, 0, 8.3] as [number, number, number], fov: 28 };
const PICTURE_ASPECT = 1000 / 800;

/** Fits the dumbbell in narrow boxes exactly as `object-contain` fits the picture. */
function FitLikePicture() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const { width, height } = useThree((s) => s.size);
  useEffect(() => {
    camera.zoom = Math.min(1, width / height / PICTURE_ASPECT);
    camera.updateProjectionMatrix();
  }, [camera, width, height]);
  return null;
}

function Moving({ onReady }: { onReady: () => void }) {
  const tilt = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const frames = useRef(0);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, rawDelta) => {
    if (!tilt.current || !spin.current) return;
    if (++frames.current === 3) onReady();
    const delta = Math.min(rawDelta, 0.05);
    const scroll = Math.min(window.scrollY / window.innerHeight, 1);
    const { x, y } = pointer.current;
    spin.current.rotation.y += delta * 0.32;
    const t = tilt.current;
    t.rotation.x = MathUtils.damp(t.rotation.x, POSE.x + y * 0.22 + scroll * 1.1, 4, delta);
    t.rotation.y = MathUtils.damp(t.rotation.y, x * 0.32, 4, delta);
    t.rotation.z = MathUtils.damp(t.rotation.z, POSE.z - scroll * 0.9, 4, delta);
    t.position.y = MathUtils.damp(t.position.y, -scroll * 0.9, 5, delta);
  });

  return (
    <group ref={tilt} rotation={[POSE.x, 0, POSE.z]}><group ref={spin} rotation-y={POSE.y}><Dumbbell /></group></group>
  );
}

export default function HeroCanvas({ onReady, onTooSlow }: { onReady: () => void; onTooSlow: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [dpr, setDpr] = useState(1.75);

  // Nothing is drawn once the hero has scrolled away.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="absolute inset-0">
      <Canvas frameloop={visible ? "always" : "never"} dpr={[1, dpr]} camera={CAMERA} style={{ pointerEvents: "none" }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping }}
        onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onTooSlow)}>
        <PerformanceMonitor flipflops={2} onDecline={() => setDpr(1)} onFallback={onTooSlow} />
        <FitLikePicture />
        <Studio />
        <Moving onReady={onReady} />
      </Canvas>
    </div>
  );
}
