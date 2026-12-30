import * as T from "three";
import { data } from "./faces.json";
import type { sculpt } from "./identity";
// Neck centre, garment top, left and right limits of the hair or hat, crown and hairline.
// Units are fractions of a cell scaled to 180.
const fittings = [
  [86, 139, 28, 149, 2, 43],
  [98, 138, 39, 132, 2, 20],
  [96, 128, 31, 147, 2, 20],
  [111, 127, 44, 142, 3, 33],
  [121, 146, 50, 157, 2, 44],
  [107, 120, 23, 134, 3, 29],
  [95, 104, 51, 133, 2, 17],
  [83, 118, 52, 157, 2, 36],
  [76, 99, 29, 143, 3, 24],
  [70, 118, 36, 113, 3, 29],
  [93, 123, 48, 152, 2, 32],
  [61, 117, 43, 145, 3, 42],
  [99, 112, 62, 151, 3, 25],
  [61, 94, 32, 104, 12, 30],
  [94, 109, 53, 133, 5, 30],
  [89, 125, 24, 156, 3, 37],
  [104, 137, 19, 159, 3, 23],
  [102, 124, 39, 143, 3, 22],
  [96, 109, 31, 141, 2, 25],
  [99, 125, 28, 148, 3, 33],
  [74, 127, 34, 152, 3, 43],
  [85, 133, 20, 147, 2, 55],
  [72, 120, 23, 117, 3, 30],
  [84, 112, 23, 116, 3, 17],
  [80, 109, 36, 132, 4, 36],
  [96, 108, 32, 135, 2, 23],
  [71, 120, 28, 140, 4, 38],
  [69, 123, 21, 140, 3, 48],
  [93, 112, 36, 140, 2, 24],
  [68, 110, 28, 139, 4, 30],
  [94, 104, 32, 134, 3, 34],
  [89, 116, 40, 137, 2, 21],
  [88, 108, 36, 132, 3, 17],
  [94, 113, 44, 148, 3, 33],
  [51, 99, 10, 123, 2, 16],
  [80, 118, 36, 134, 2, 26],
  [71, 100, 23, 133, 2, 22],
  [92, 113, 49, 148, 3, 21],
  [70, 111, 46, 124, 2, 17],
  [91, 124, 57, 147, 2, 32],
  [84, 146, 26, 134, 2, 16],
  [86, 122, 50, 155, 2, 35],
  [96, 139, 48, 144, 2, 25],
  [72, 113, 49, 144, 2, 20],
  [97, 142, 38, 141, 2, 17],
  [73, 106, 38, 137, 2, 31],
  [51, 121, 7, 125, 2, 28],
  [99, 127, 33, 151, 2, 32],
  [74, 128, 33, 144, 2, 33],
  [83, 116, 29, 149, 3, 33],
  [83, 126, 37, 138, 2, 27],
  [92, 130, 26, 152, 3, 41],
  [94, 135, 52, 136, 3, 25],
  [91, 140, 43, 136, 3, 35],
  [88, 134, 25, 142, 2, 39],
  [94, 137, 36, 138, 2, 38],
  [96, 146, 24, 155, 3, 39],
  [93, 133, 33, 131, 3, 23],
  [86, 133, 33, 148, 3, 34],
];
const clamp = T.MathUtils.clamp;
export function finish(
  i: number,
  face: ReturnType<typeof sculpt>,
  cut: string,
) {
  const cx = 90,
    start = 146,
    left = 24,
    right = 156,
    top = 4,
    brow = cut === "cap" || cut === "hat" ? 45 : 22;
  const { map, ix, cols, rows, manual } = face;
  function atlas(x: number, y: number) {
    return [
      ((ix % cols) + clamp(x, 3, 177) / 180) / cols,
      1 - (Math.floor(ix / cols) + clamp(y, 3, 177) / 180) / rows,
    ];
  }
  function material(factor: number, light: number, rough: number) {
    return new T.MeshStandardMaterial({
      map,
      color: new T.Color().setScalar(factor),
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: light,
      side: T.DoubleSide,
      roughness: rough,
    });
  }
  const fabric = material(0.54, 0.18, 0.78),
    hair = material(0.43, 0.29, 0.68),
    neck = material(0.38, 0.21, 0.76);
  const chin = manual ? manual[3] : data[face.id]![152][1] * 0.018;
  const cap = ["hat", "cap", "beret", "helm", "hood", "horns", "wolf"].includes(
    cut,
  );
  function bind(
    g: T.BufferGeometry,
    xform: T.Matrix4,
    part: "head" | "collar" | "neck" | "hair" | "jacket" | "brim",
  ) {
    const v = g.attributes.position;
    const dest = new Float32Array(v.count * 2);
    for (let n = 0; n < v.count; n++) {
      const p = new T.Vector3().fromBufferAttribute(v, n).applyMatrix4(xform);
      let x = 0,
        y = 0;
      if (part === "jacket" || part === "collar" || part === "neck") {
        const t = clamp((0.539 - p.y) / 0.235, 0, 1);
        x =
          cx +
          Math.sin(clamp(p.x / 0.232, -1, 1) * 1.17) *
            Math.min(83, cx - 3, 177 - cx);
        y = start + (177 - start) * (t < 0.98 ? t : 0.98) + Math.abs(p.x) * 29;
        if (part === "neck") {
          y = T.MathUtils.lerp(
            Math.min(start - 2, chin + 5),
            start,
            clamp((0.587 - p.y) / 0.063, 0, 1),
          );
          x = cx + p.x * 172;
        }
      } else {
        const wide = part === "brim" ? 0.153 : cap ? 0.128 : 0.113;
        const h = part === "brim" ? 0.054 : part === "hair" ? 0.066 : 0.057;
        const lateral = clamp(p.x / wide, -1, 1);
        x = (left + right) / 2 + lateral * (right - left) * 0.485;
        y = T.MathUtils.lerp(
          top,
          brow,
          clamp((0.144 - p.y) / (0.144 - h), 0, 1),
        );
        if (p.y < h && part !== "brim") {
          const rightSide = p.x > 0;
          const edge = rightSide ? right : left;
          const centre = rightSide
            ? right - (right - left) * 0.12
            : left + (right - left) * 0.12;
          const k = clamp((h - p.y) / 0.058, 0, 1);
          x = T.MathUtils.lerp(
            x,
            centre + (edge - centre) * (0.72 * Math.sin(p.z * 24)),
            k,
          );
          y =
            brow +
            clamp((h - p.y) / 0.27, 0, 1) * (Math.min(start, chin + 18) - brow);
        }
      }
      dest.set(atlas(x, y), 2 * n);
    }
    g.setAttribute("uv", new T.BufferAttribute(dest, 2));
  }
  return { bind, fabric, hair, neck };
}
export function detail(g: T.BufferGeometry, steps = 1) {
  let current = g;
  for (let iteration = 0; iteration < steps; iteration++) {
    const p = current.attributes.position,
      u = current.attributes.uv;
    const pts = Array.from(p.array),
      uv = Array.from(u.array),
      faces: number[] = [],
      edges = new Map<number, number>();
    const indices = current.index!.array;
    function middle(a: number, b: number) {
      const key = Math.min(a, b) * 100000 + Math.max(a, b);
      if (edges.has(key)) return edges.get(key)!;
      const k = pts.length / 3;
      edges.set(key, k);
      for (let j = 0; j < 3; j++)
        pts.push((pts[a * 3 + j] + pts[b * 3 + j]) / 2);
      for (let j = 0; j < 2; j++) uv.push((uv[a * 2 + j] + uv[b * 2 + j]) / 2);
      return k;
    }
    for (let j = 0; j < indices.length; j += 3) {
      const a = indices[j],
        b = indices[j + 1],
        c = indices[j + 2],
        x = middle(a, b),
        y = middle(b, c),
        z = middle(c, a);
      faces.push(a, x, z, x, b, y, z, y, c, x, y, z);
    }
    current = new T.BufferGeometry();
    current.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    current.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    current.setIndex(faces);
    current.computeVertexNormals();
  }
  return current;
}
