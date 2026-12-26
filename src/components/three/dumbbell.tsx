"use client";

import { useMemo } from "react";
import { darkSteel, faceLabel, knurled, lathe, rubber, steel, yellow } from "./materials";

function Head({ side, label }: { side: 1 | -1; label: ReturnType<typeof faceLabel> }) {
  const g = useMemo(() => ({
    body: lathe([[0, 0], [0.62, 0], [0.92, 0.1], [1, 0.2], [1, 0.34], [0.965, 0.36], [0.965, 0.6], [1, 0.62], [1, 0.8], [0.92, 0.92], [0.78, 0.95], [0.74, 0.9], [0, 0.9]]),
    band: lathe([[0.95, 0.37], [0.985, 0.385], [0.985, 0.575], [0.95, 0.59]]),
    ring: lathe([[0.66, 0.9], [0.665, 0.935], [0.735, 0.935], [0.74, 0.9]]),
    collar: lathe([[0.18, -0.16], [0.27, -0.14], [0.27, -0.08], [0.36, -0.05], [0.4, 0.01]]),
  }), []);
  return (
    // The lathe's axis (Y) is laid along the handle (X), pointing outwards.
    <group position-x={side * 0.72} rotation-z={side * -Math.PI / 2}>
      <mesh geometry={g.body} material={rubber} />
      <mesh geometry={g.band} material={yellow} />
      <mesh geometry={g.ring} material={yellow} />
      <mesh geometry={g.collar} material={steel} />
      <mesh position-y={0.904} rotation={[-Math.PI / 2, 0, side * (Math.PI / 2)]} material={label}><circleGeometry args={[0.62, 48]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        return <mesh key={i} position={[Math.cos(a) * 0.58, 0.91, Math.sin(a) * 0.58]} material={darkSteel}><cylinderGeometry args={[0.032, 0.036, 0.03, 6]} /></mesh>;
      })}
    </group>
  );
}

export function Dumbbell() {
  const grip = useMemo(() => knurled(18, 22), []);
  const label = useMemo(() => faceLabel("GM", "30 KG"), []);
  const handle = useMemo(() => lathe([[0.15, -0.7], [0.155, -0.42], [0.185, 0], [0.155, 0.42], [0.15, 0.7]], 48), []);
  return (
    <group>
      <mesh rotation-z={Math.PI / 2} geometry={handle} material={grip} />
      <Head side={1} label={label} />
      <Head side={-1} label={label} />
    </group>
  );
}
