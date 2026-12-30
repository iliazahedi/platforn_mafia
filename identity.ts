import * as T from "three";
import { data, tri } from "./faces.json";
// Costume, hair, head treatment, garment finish from the portrait atlas.
const traits = `21202a 49322b hat pinstripe
21171a 170f10 crop tie
ddd6ba 391a14 waves stethoscope
95643e 321e16 crop trench
1e1c23 291715 beret leather
b59373 483229 cap braces
711327 c3afa2 curls chain
4d3626 261815 curls vest
69301c a73814 waves cloak
503121 493329 bald braces
201824 180f0d waves lace
42362c 908779 curls goggles
1c3940 231c19 waves cloak
ad9e88 4f3522 hood cross
191945 171312 hood stars
122c36 111a1f horns plate
ded1b1 876037 curls pearl
20222c 261b17 curls braid
162340 a09584 waves braid
524530 53321e curls cloak
551b24 23130e curls braid
231b26 221818 hood braid
433424 493225 curls goggles
292334 1d1118 waves lace
59504a 211918 waves wrap
872012 8f2716 waves rays
c5ab8a 91643e curls goggles
152b56 7f827e hood braid
cfd1cd c5bbae hood stars
545051 45322b cap plate
38404b 38291d helm plate
304728 3c251a curls vine
192338 0e101c waves feather
825629 241911 hood rays
172030 181515 waves feather
916a58 533524 curls vest
253142 686263 hat braid
34402c 57371f hood leather
8c5a40 211714 bald beads
46352b 432b19 curls vest
624b72 382642 waves stars
27212a 211813 curls wrap
988a92 c6c2c2 waves rays
33211c 31201c crop braces
243960 182e5d waves stars
262330 211914 hood wrap
373647 282531 wolf fur
3d111b 251119 waves roses
302826 201a15 hood beak
343844 1b1314 helm plate
761020 23101a hood lace
361726 170e17 horns plate
16171a 181414 bald leather
21181d 140f0f crop tie
241a1e 792912 beret vest
342827 9b826e cap badge
18141b 201514 hood leather
d6c6b1 311816 curls lace
172031 241711 cap badge`.split("\n");
export function identity(i: number) {
  const [coat, hair, cut, style] = traits[i].split(" ");
  return { coat: parseInt(coat, 16), hair: parseInt(hair, 16), cut, style };
}
// Reference points in units of 180 per cell. Temple, other temple,
// eye line, chin, forehead, nose projection and profile depth.
const anchors: Record<number, number[]> = {
  15: [46, 139, 61, 120, 23, 92, 1.4],
  20: [63, 148, 74, 134, 37, 100, 1],
  22: [54, 119, 50, 109, 23, 105, 1.1],
  24: [68, 138, 46, 99, 15, 119, 1.12],
  29: [61, 138, 37, 98, 19, 114, 1.05],
  36: [64, 135, 49, 100, 24, 112, 1.05],
  38: [68, 132, 34, 81, 12, 108, 1],
  43: [67, 140, 34, 99, 8, 121, 1.04],
  46: [50, 156, 56, 143, 12, 142, 2.1],
  48: [60, 141, 54, 141, 13, 113, 2.2],
  49: [65, 143, 48, 116, 16, 120, 1.25],
  50: [55, 137, 43, 104, 12, 96, 1.1],
  51: [36, 153, 75, 147, 29, 100, 1.5],
};
const V = T.Vector3;
const cache = new Map<string, T.Texture>();
export function texture(el: HTMLCanvasElement, set = false) {
  const key = set
    ? "set"
    : el.dataset.actor === "0"
      ? "don"
      : "film" +
        Math.floor(
          Number(el.closest(".performance")!.getAttribute("data-film")) / 12,
        );
  if (!cache.has(key)) {
    const face = el.closest(".performance")!.querySelector(".face")!;
    const css = getComputedStyle(face);
    const src = (
      set
        ? getComputedStyle(el.parentElement!).backgroundImage
        : css.backgroundImage
    )
      .trim()
      .replace(/^url\(["']?/, "")
      .replace(/["']?\)$/, "");
    const tex = new T.TextureLoader().load(src);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    cache.set(key, tex);
  }
  return cache.get(key)!;
}
const rings = [
  [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7],
  [
    263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390,
    249,
  ],
  [
    78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14,
    87, 178, 88, 95,
  ],
];
const outline = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378,
  400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21,
  54, 103, 67, 109,
];
export function sculpt(i: number, el: HTMLCanvasElement) {
  const id = Number(el.closest(".performance")!.getAttribute("data-film")),
    ref = data[id] || data[52]!;
  const raw = ref.map(([x, y, z]) => new V(x, -y, -z));
  const right = raw[263].clone().sub(raw[33]).normalize(),
    up = raw[10].clone().sub(raw[152]).normalize();
  const front = right.clone().cross(up).normalize();
  up.crossVectors(front, right);
  const center = raw[33].clone().lerp(raw[263], 0.5);
  const width = raw[234].distanceTo(raw[454]);
  const pts: number[] = [],
    uv: number[] = [],
    faces = tri.map((pair) => pair[0]);
  const ix = id % 12,
    cols = id === 0 ? 1 : 4,
    rows = id === 0 ? 1 : 3;
  const manual = data[id]
    ? undefined
    : (
        {
          46: [40, 144, 61, 143, 12, 91, 2.1],
          48: [43, 142, 67, 158, 24, 94, 2.4],
          82: [44, 136, 75, 137, 45, 91, 1.9],
          83: [46, 135, 69, 130, 43, 91, 1.65],
        } as Record<number, number[]>
      )[id];
  const stature = [9, 29, 52, 55, 58].includes(i)
    ? 1.07
    : [2, 7, 10, 23, 35].includes(i)
      ? 0.956
      : 1;
  raw.forEach((v, n) => {
    const delta = v.clone().sub(center);
    const x = (delta.dot(right) / width) * 0.164 * stature;
    const y = (delta.dot(up) / raw[10].distanceTo(raw[152])) * 0.181;
    let z = 0.078 + (delta.dot(front) / width) * 0.151 - y * 0.042;
    let [u, w] = ref[n].map((v) => v / 10000);
    if (manual) {
      const [left, r, eyes, chin, top, nose, depth] = manual;
      const mid = (left + r) / 2;
      const shift = Math.exp(-((x * x) / 0.0048 + (y + 0.025) ** 2 / 0.004));
      u = (mid + (x / 0.17) * (r - left) + (nose - mid) * shift) / 180;
      w =
        (eyes - y * (y > 0 ? (eyes - top) / 0.064 : (chin - eyes) / 0.118)) /
        180;
      z += 0.075 * (depth - 1) * shift;
    }
    pts.push(x, y + 0.005, z);
    uv.push(
      ((ix % cols) + T.MathUtils.clamp(u, 0.012, 0.988)) / cols,
      1 - (Math.floor(ix / cols) + T.MathUtils.clamp(w, 0.012, 0.988)) / rows,
    );
  });
  for (const r of rings) {
    const k = pts.length / 3;
    for (let d = 0; d < 3; d++)
      pts.push(
        r.reduce((a, b) => a + pts[b * 3 + d], 0) / r.length +
          (d === 2 ? 0.0015 : 0),
      );
    for (let d = 0; d < 2; d++)
      uv.push(r.reduce((a, b) => a + uv[b * 2 + d], 0) / r.length);
    r.forEach((a, j) => faces.push(k, a, r[(j + 1) % r.length]));
  }
  // Wrap the facial boundary over the temples and under the jaw.
  const base = pts.length / 3;
  for (let k = 0; k < outline.length; k++) {
    const n = outline[k],
      j = (k + 1) % outline.length;
    const yy = pts[3 * n + 1],
      under = yy < -0.05;
    pts.push(
      pts[3 * n] * (under ? 0.83 : 0.99),
      yy + (under ? 0.044 : 0.006),
      under ? 0.008 : -0.028,
    );
    uv.push(uv[2 * n], uv[2 * n + 1] - (under ? 0.045 / rows : 0));
    faces.push(n, base + k, base + j, n, base + j, outline[j]);
  }
  for (let j = 0; j < faces.length; j += 3) {
    const a = new V().fromArray(pts, faces[j] * 3),
      b = new V().fromArray(pts, faces[j + 1] * 3),
      c = new V().fromArray(pts, faces[j + 2] * 3);
    if (b.sub(a).cross(c.sub(a)).z < 0)
      [faces[j + 1], faces[j + 2]] = [faces[j + 2], faces[j + 1]];
  }
  // Relax abrupt depth changes along the nostrils, preserving the measured silhouette.
  const adj = Array.from({ length: 468 }, () => new Set<number>());
  for (const [a, b] of tri) {
    adj[a].add(b);
    adj[b].add(a);
  }
  for (let n = 0; n < 468; n++) {
    const x = pts[n * 3],
      y = pts[n * 3 + 1];
    if (Math.abs(x) < 0.026 && y > -0.049 && y < -0.008 && adj[n].size) {
      const average =
        [...adj[n]].reduce((sum, j) => sum + pts[j * 3 + 2], 0) / adj[n].size;
      pts[n * 3 + 2] = mixDepth(pts[n * 3 + 2], average);
    }
  }
  function mixDepth(a: number, b: number) {
    return a * 0.37 + b * 0.63;
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(faces);
  geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const map = texture(el);
  const material = new T.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.42,
    color: 0xaaaaaa,
    roughness: 0.79,
    side: T.DoubleSide,
  });
  const pivot = new T.Matrix4().makeBasis(right, up, front);
  const angles = new T.Euler().setFromRotationMatrix(pivot, "YXZ");
  angles.x = T.MathUtils.clamp(angles.x * 0.97, -0.46, 0.43);
  angles.z *= 0.97;
  angles.y *= 0.995;
  const pose = new T.Quaternion().setFromEuler(angles);
  const pos = geo.attributes.position;
  return {
    geo,
    material,
    id,
    width,
    center,
    pivot,
    ix,
    cols,
    rows,
    manual,
    stature,
    pose,
    map,
    animate(t: number, active: number, impulse: number) {
      const breath = Math.sin(t * 2.73 + i * 0.47);
      const tension = active * (i % 3 === 0 ? 1 : -0.7) + impulse * 0.65;
      for (let n = 0; n < 468; n++) {
        const x = pts[n * 3],
          y = pts[n * 3 + 1],
          z = pts[n * 3 + 2];
        const jaw =
          T.MathUtils.smoothstep(-y, 0.038, 0.091) *
          (0.00073 * breath + 0.0016 * impulse);
        const brow = Math.exp(
          -(((y - 0.035) / 0.015) ** 2 + ((Math.abs(x) - 0.033) / 0.029) ** 2),
        );
        pos.setY(
          n,
          y -
            jaw +
            brow *
              (0.0028 * tension + 0.0006 * breath) *
              (1 + Math.sign(x) * 0.21),
        );
        pos.setZ(n, z - jaw * 0.65 + brow * tension * 0.0008);
      }
      const blink =
        manual || [0, 3, 4, 10, 33, 47].includes(i)
          ? 0
          : Math.pow(
              Math.max(
                0,
                Math.cos(((t - 1.6 - (i % 4) * 0.09) * Math.PI * 2) / 6),
              ),
              225,
            );
      for (let k = 0; k < 2; k++) {
        const lid = rings[k];
        for (let j = 1; j <= 7; j++) {
          const a = lid[j],
            b = lid[16 - j];
          pos.setY(
            a,
            T.MathUtils.lerp(pts[a * 3 + 1], pts[b * 3 + 1], blink * 0.86),
          );
          pos.setY(
            b,
            T.MathUtils.lerp(pts[b * 3 + 1], pts[a * 3 + 1], blink * 0.12),
          );
        }
        pos.setY(
          468 + k,
          T.MathUtils.lerp(
            pts[(468 + k) * 3 + 1],
            pts[lid[12] * 3 + 1],
            blink * 0.75,
          ),
        );
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
