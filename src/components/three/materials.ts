import * as THREE from "three";

export const rubber = new THREE.MeshPhysicalMaterial({ color: "#1b1c1e", roughness: 0.5, metalness: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.45 });
export const yellow = new THREE.MeshPhysicalMaterial({ color: "#ffc800", roughness: 0.34, metalness: 0.12, clearcoat: 0.6, clearcoatRoughness: 0.25 });
export const steel = new THREE.MeshStandardMaterial({ color: "#c4c7cb", roughness: 0.24, metalness: 1 });
export const darkSteel = new THREE.MeshStandardMaterial({ color: "#55585d", roughness: 0.34, metalness: 1 });

/** Diamond grip pattern, drawn once in the browser: nothing to download. */
export function knurled(repeatX: number, repeatY: number) {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(size, size);
  const wave = (v: number) => Math.abs(((v / size) * 2) % 2 - 1);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const v = 255 * Math.min(wave(x + y), wave(x - y + size));
    image.data.set([v, v, v, 255], (y * size + x) * 4);
  }
  ctx.putImageData(image, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ color: "#a9adb2", roughness: 0.36, metalness: 1, bumpMap: map, bumpScale: 3 });
}

/** Lettering for a round face, using the site's headline font. */
export function faceLabel(big: string, small: string) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const family = getComputedStyle(document.documentElement).getPropertyValue("--f-head") || "sans-serif";
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const draw = () => {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#ffc800";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 250px ${family}`;
    ctx.fillText(big, size / 2, size * 0.44);
    ctx.font = `900 84px ${family}`;
    ctx.fillText(small, size / 2, size * 0.74);
    texture.needsUpdate = true;
  };
  draw();
  document.fonts.load(`900 100px ${family}`).then(draw, () => {});
  return new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.4, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -2 });
}

/** Solid of revolution from [radius, height] pairs. Doubled corners keep the edges crisp. */
export function lathe(points: [number, number][], segments = 72) {
  const crisp = points.flatMap(([r, y], i) => {
    if (i === 0 || i === points.length - 1) return [new THREE.Vector2(r, y)];
    const toward = (j: number) => new THREE.Vector2(...points[j]).sub(new THREE.Vector2(r, y)).setLength(0.004).add(new THREE.Vector2(r, y));
    return [toward(i - 1), toward(i + 1)];
  });
  return new THREE.LatheGeometry(crisp, segments);
}
