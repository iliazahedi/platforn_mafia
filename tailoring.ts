import * as T from "three";
// Textile patches selected in 180-unit portrait cells, avoiding hands and equipment.
const swatches = [
  [111, 137, 171, 177],
  [125, 143, 177, 177],
  [82, 132, 142, 176],
  [8, 109, 42, 158],
  [127, 133, 173, 176],
  [59, 135, 150, 178],
  [24, 120, 121, 174],
  [117, 117, 173, 178],
  [10, 115, 77, 159],
  [10, 121, 62, 171],
  [37, 137, 124, 177],
  [8, 128, 69, 177],
  [63, 128, 152, 176],
  [6, 116, 111, 177],
  [15, 114, 97, 177],
  [84, 112, 175, 173],
  [34, 139, 112, 172],
  [19, 124, 117, 177],
  [8, 112, 88, 176],
  [21, 114, 99, 167],
  [4, 87, 68, 160],
  [115, 117, 174, 175],
  [61, 129, 114, 177],
  [45, 141, 100, 177],
  [12, 120, 62, 174],
  [5, 129, 74, 177],
  [11, 115, 60, 172],
  [8, 111, 117, 173],
  [8, 108, 58, 175],
  [29, 120, 101, 168],
  [3, 119, 107, 177],
  [13, 125, 94, 172],
  [12, 108, 152, 176],
  [9, 115, 128, 177],
  [6, 119, 73, 176],
  [23, 121, 83, 174],
  [24, 93, 119, 170],
  [43, 118, 162, 176],
  [41, 127, 81, 172],
  [104, 114, 159, 137],
  [8, 119, 74, 177],
  [103, 102, 150, 126],
  [31, 149, 109, 177],
  [32, 110, 93, 166],
  [30, 143, 113, 177],
  [7, 111, 90, 176],
  [9, 105, 66, 167],
  [23, 119, 70, 169],
  [4, 128, 94, 170],
  [4, 108, 85, 172],
  [124, 103, 170, 174],
  [16, 112, 74, 177],
  [15, 114, 77, 172],
  [8, 112, 58, 176],
  [138, 128, 177, 173],
  [39, 134, 92, 177],
  [93, 144, 167, 176],
  [17, 132, 64, 174],
  [17, 112, 79, 177],
];
export function tailor(i: number, map: T.Texture) {
  const [a, b, c, d] = [21, 148, 66, 177],
    col = i === 0 ? 1 : 4,
    rows = i === 0 ? 1 : 3,
    k = i % 12;
  const mat = new T.MeshStandardMaterial({
    map,
    roughness: 0.72,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.13,
    color: 0xbbbbbf,
  });
  function fit(g: T.BufferGeometry) {
    const pos = g.attributes.position,
      uv = g.attributes.uv;
    g.computeBoundingBox();
    const bounds = g.boundingBox!;
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j) / bounds.max.x,
        y = (pos.getY(j) - bounds.min.y) / (bounds.max.y - bounds.min.y);
      const u = T.MathUtils.lerp(a, c, Math.abs(x)),
        v = T.MathUtils.lerp(d, b, y);
      uv.setXY(
        j,
        ((k % col) + u / 180) / col,
        1 - (Math.floor(k / col) + v / 180) / rows,
      );
      const crease =
        0.0038 *
          Math.sin(
            16 * Math.atan2(x, pos.getZ(j) / bounds.max.z) + Math.cos(y * 7),
          ) +
        0.002 * Math.sin(y * 63 + 4 * x);
      pos.setZ(j, pos.getZ(j) + crease);
    }
    g.computeVertexNormals();
  }
  return { mat, fit };
}
export function locks(i: number, cut: string, color: number) {
  const long = cut === "waves" || cut === "curls",
    curl = cut === "curls";
  const geo = new T.BufferGeometry(),
    pts: number[] = [],
    colors: number[] = [],
    idx: number[] = [];
  const K = 580,
    M = 24;
  let seed = 9 + i * 21;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const base = new T.Color(color);
  for (let k = 0; k < K; k++) {
    const angle = (k / K - 0.5) * Math.PI * 2;
    const forward = Math.abs(angle) < (i === 3 ? 0.67 : 0.93);
    const length = forward
      ? 0.052 + rand() * 0.026
      : long
        ? 0.22 + rand() * (curl ? 0.083 : 0.175)
        : 0.116 + rand() * 0.071;
    const variation = rand(),
      phase = angle * 7 + variation * 0.41;
    const pigment = base.clone().multiplyScalar(0.42 + 1.47 * rand());
    for (let j = 0; j <= M; j++) {
      const f = j / M;
      const a =
        angle -
        (1 - f) * 0.81 +
        Math.sin(phase + f * (curl ? 15 : 8)) * (curl ? 0.158 : 0.085) +
        variation * 0.023;
      const r =
        ((long ? 0.101 : 0.091) +
          0.015 * variation +
          0.007 * Math.cos(f * 9 + phase)) *
        (0.2 + 0.8 * Math.sin(Math.min(1, f * (forward ? 1.31 : 3.3)) * 1.57));
      const x = r * Math.sin(a),
        z = r * Math.cos(a) - 0.011 + 0.012 * Math.sin(phase + f * 9),
        y = 0.132 + variation * 0.013 - length * f - 0.026 * Math.sin(f * 1.57);
      const w = (0.003 + variation * 0.0025) * (1 - f ** 3);
      for (let s = 0; s < 3; s++) {
        const dx = (s - 1) * w,
          dy = s === 1 ? w * 0.7 : 0;
        pts.push(
          x + Math.cos(a) * dx + Math.sin(a) * dy,
          y,
          z - Math.sin(a) * dx + Math.cos(a) * dy,
        );
        colors.push(pigment.r, pigment.g, pigment.b);
        if (s && j) {
          const t = pts.length / 3 - 1;
          idx.push(t - 1, t, t - 3, t - 3, t - 4, t - 1);
        }
      }
    }
  }
  geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return {
    geo,
    mat: new T.MeshStandardMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      roughness: 0.55,
    }),
  };
}
