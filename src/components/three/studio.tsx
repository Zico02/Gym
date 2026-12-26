"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Softbox lighting built from shapes, rendered once: no HDR file to download. */
export const Studio = () => (
  <>
    <directionalLight position={[4, 6, 5]} intensity={1.6} />
    {/* Fill from the camera, so the lettering stays bright when a head faces the visitor. */}
    <directionalLight position={[-1, 1, 9]} intensity={1.8} />
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3.2} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[9, 3, 1]} />
      <Lightformer form="rect" intensity={5} position={[-5, 1.5, 3]} rotation-y={Math.PI / 3} scale={[1.2, 6, 1]} />
      <Lightformer form="rect" intensity={2.4} position={[5, 0, 2]} rotation-y={-Math.PI / 2.6} scale={[2, 5, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#ffd35c" position={[1, -4, 2]} rotation-x={-Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="rect" intensity={1.6} position={[0, 1, 8]} scale={[8, 0.6, 1]} />
    </Environment>
  </>
);
