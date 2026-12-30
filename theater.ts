import { pattern, skirt } from "./wardrobe";
import { cues, performanceFor } from "./perform";
import { finish, detail } from "./studio";
import { tailor, locks } from "./tailoring";
import { identity, sculpt, texture } from "./identity";
import * as T from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { shapes } from "./props";
import { moves } from "./motions";
const V = T.Vector3,
  pi = Math.PI,
  { sin, cos } = Math;
const vec = (x = 0, y = 0, z = 0) => new V(x, y, z);
type Obj = T.Object3D;
const mix = T.MathUtils.lerp;
const smooth = (t: number) => T.MathUtils.smoothstep(t, 0, 1);
let renderer: T.WebGLRenderer | undefined;
function grain(kind: number) {
  const size = 256,
    pixels = new Uint8Array(size * size * 4);
  let seed = 567;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      seed = (seed * 16807) % 2147483647;
      const rand = seed / 2147483647;
      const u = (x * pi) / 128,
        v = (y * pi) / 128;
      const folded = sin(u * 14 + sin(v * 3) * 0.65 + sin(v * 5 + 0.9) * 0.3);
      const l =
        kind === 0
          ? 170 + 31 * folded + 20 * cos(v * 74) * cos(u * 80) + rand * 44
          : kind === 1
            ? 98 +
              rand * 112 +
              18 * sin(u * 7 + sin(v * 21)) * cos(v * 9) +
              (x % 32 === 0 || y % 16 === 0 ? -66 : 0)
            : 180 + 34 * sin(9 * u + sin(v * 18)) * cos(v * 13) + rand * 38;
      pixels.set([l, l, l, 255], 4 * (x + y * size));
    }
  const tex = new T.DataTexture(pixels, size, size);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
const tweed = grain(0),
  stone = grain(1),
  crater = grain(2);
function context() {
  if (!renderer) {
    const canvas = document.createElement("canvas"),
      gl = canvas.getContext("webgl2", { alpha: false, antialias: true });
    if (!gl) return;
    renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true });
    renderer.setSize(720, 720, false);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
  }
  return renderer;
}
export function theater(el: HTMLCanvasElement, i: number) {
  const gpu = context();
  if (!gpu) return;
  const size = el.closest(".screenRoom,.donBox") ? 1080 : 720;
  el.width = el.height = size;
  gpu.setSize(size, size, false);
  const out = el.getContext("2d")!,
    [title, , tool, wind, action] = performanceFor(el, i);
  const cue = Number(el.dataset.cue);
  const look = identity(i);
  if (cue >= 22) {
    look.hair = 0x251810;
    look.style = cue === 22 ? "tie" : "badge";
    look.coat = cue === 22 ? 0x34221a : 0x172125;
  }
  const hat =
      [
        "hood",
        "waves",
        "crop",
        "cap",
        "waves",
        "hood",
        "hat",
        "bald",
        "crop",
        "waves",
        "waves",
        "crop",
        "crop",
        "crop",
        "curls",
        "hood",
        "hood",
        "crop",
        "hood",
        "curls",
        "crop",
        "horns",
        "crop",
        "cap",
        "cap",
      ][Number(el.dataset.cue)] ?? look.cut,
    style = look.style;
  const city = i < 6 || i >= 52,
    council = (i >= 6 && i <= 10) || (i >= 16 && i <= 21),
    dark = i === 15 || (i >= 46 && i < 52);
  const female =
    cue >= 22
      ? false
      : [
          2, 4, 6, 8, 10, 12, 14, 16, 19, 21, 23, 25, 26, 28, 30, 32, 35, 37,
          39, 40, 42, 44, 47, 50, 54, 56, 57,
        ].includes(i);
  const accent =
    cues[Number(el.dataset.cue)]?.[5] ??
    (city
      ? 0xff4430
      : council
        ? 0xffae46
        : dark
          ? 0xfe2549
          : [0x47cfdd, 0x829aff, 0x61e8a7, 0x56bffa][i % 4]);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.05, 30);
  const mats = new Map<string, T.Material>();
  function paint(color: number, metal = 0, rough = 0.58, lit = false) {
    const key = [color, metal, rough, lit].join();
    if (!mats.has(key))
      mats.set(
        key,
        lit
          ? new T.MeshBasicMaterial({ color })
          : new T.MeshStandardMaterial({
              color,
              roughness: rough,
              metalness: metal,
            }),
      );
    return mats.get(key)!;
  }
  const black = paint(0x12141c),
    trim = paint(0xe4ac61, 0.61, 0.26),
    leather = paint(0x281c1d, 0.1, 0.4),
    metal = paint(0x9aa6b8, 0.67, 0.29),
    white = paint(0xe6d7bd),
    shine = paint(accent, 0, 0, true),
    core = paint(0xffecc8, 0, 0, true);
  const skin = paint(
    dark
      ? 0x372b33
      : [0xb66e50, 0x9f5942, 0xd78e69, 0xb57755, 0xd59371, 0x925439][i % 6],
    0,
    0.63,
  );
  const fabric = paint(look.coat, 0.015, 0.71),
    hair = paint(look.hair, 0.035, 0.67);
  const gset = new Set<T.BufferGeometry>();
  function add<A extends Obj>(parent: Obj, o: A, x = 0, y = 0, z = 0) {
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  const group = (p: Obj, x = 0, y = 0, z = 0) => add(p, new T.Group(), x, y, z);
  function mesh(
    p: Obj,
    geo: T.BufferGeometry,
    m: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    gset.add(geo);
    const a = add(p, new T.Mesh(geo, m), x, y, z);
    a.castShadow = true;
    a.receiveShadow = true;
    return a;
  }
  const sphere = new T.SphereGeometry(1, 36, 24),
    cube = new T.BoxGeometry();
  function oval(
    p: Obj,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
  ) {
    const o = mesh(p, sphere, m, x, y, z);
    o.scale.set(a, b, d);
    return o;
  }
  function box(
    p: Obj,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
  ) {
    const o = mesh(p, cube, m, x, y, z);
    o.scale.set(a, b, d);
    return o;
  }
  function turn(
    p: Obj,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    w = 0.004,
  ) {
    return mesh(p, new T.TorusGeometry(r, w, 6, 40), m, x, y, z);
  }
  function profile(p: Obj, m: T.Material, points: number[][], depth = 1) {
    const geo = new T.LatheGeometry(
      points.map(([y, r]) => new T.Vector2(r, y)),
      32,
    );
    const o = mesh(p, geo, m);
    o.scale.z = depth;
    return o;
  }
  function tube(p: Obj, m: T.Material, w: number, ...points: number[][]) {
    return mesh(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map(([x, y, z]) => vec(x, y, z))),
        Math.max(6, points.length * 2),
        w,
        6,
        false,
      ),
      m,
    );
  }
  const world = group(scene),
    body = group(world),
    head = group(body, 0, 0.664, 0.018);
  const filmId = Number(el.closest(".performance")!.getAttribute("data-film")),
    cut = pattern(filmId),
    chest = cut.chest;
  el.dataset.rig = String(filmId);
  const clothPanel = skirt(filmId);
  const weaveMat = new T.MeshStandardMaterial({
    color: cut.dye,
    map: tweed,
    bumpMap: tweed,
    bumpScale: 0.0025,
    roughness: 0.72,
    side: T.DoubleSide,
  });
  mats.set("tailored", weaveMat);
  mesh(body, clothPanel.geo, weaveMat);
  for (const side of [-1, 1])
    tube(
      body,
      weaveMat,
      0.005,
      [0.052 * side, 0.125, 0.11],
      [side * 0.092, 0.31, 0.112],
      [side * 0.106, 0.45, 0.112],
      [side * 0.07, 0.504, 0.073],
    );

  const neckline = paint(
    [14, 38, 43, 52].includes(i) ? 0x603429 : dark ? 0x2b1825 : 0x8c5340,
    0,
    0.79,
  );
  const likeness = sculpt(i, el);
  const studio = finish(i, likeness, hat);
  mats.set("portrait-hair", studio.hair);
  mats.set("portrait-neck", studio.neck);
  mats.set("portrait-fabric", studio.fabric);
  function dress(
    o: T.Mesh,
    root: T.Object3D,
    kind: Parameters<typeof studio.bind>[2],
  ) {
    root.updateWorldMatrix(true, true);
    const transform = new T.Matrix4()
      .copy(root.matrixWorld)
      .invert()
      .multiply(o.matrixWorld);
    const geo = kind === "collar" ? detail(o.geometry, 3) : o.geometry.clone();
    gset.add(geo);
    studio.bind(geo, transform, kind);
    o.geometry = geo;
    o.material =
      kind === "collar" || kind === "jacket"
        ? studio.fabric
        : kind === "neck"
          ? studio.neck
          : studio.hair;
  }
  const outfit = tailor(likeness.id, texture(el));
  mats.set("garment", outfit.mat);
  const jacket = profile(
    body,
    outfit.mat,
    [
      [-0.09, 0],
      [-0.086, 0.16],
      [0.09, cut.waist * 0.97],
      [0.19, cut.waist],
      [0.34, chest * 0.94],
      [0.43, chest],
      [0.48, chest * 0.91],
      [0.514, 0.1],
      [0.52, 0.06],
    ],
    0.64,
  );
  outfit.fit(jacket.geometry);
  dress(jacket, body, "jacket");
  const neckSurface = profile(
    body,
    neckline,
    [
      [0.465, 0.109],
      [0.498, 0.081],
      [0.531, 0.061],
      [0.566, 0.057],
      [0.597, 0.065],
      [0.65, 0.071],
    ],
    0.92,
  );
  dress(neckSurface, body, "neck");
  profile(
    body,
    leather,
    [
      [0.06, 0.156],
      [0.115, 0.15],
    ],
    0.69,
  );
  box(body, trim, 0, 0.087, 0.109, 0.068, 0.04, 0.016);
  box(body, black, 0, 0.087, 0.119, 0.047, 0.025, 0.004);
  profile(
    body,
    city || council ? fabric : leather,
    [
      [0.48, 0.093],
      [0.535, 0.076],
      [0.539, 0.065],
    ],
    0.99,
  );
  for (const side of [-1, 1]) {
    for (let n = 0; n < 4; n++)
      oval(
        body,
        trim,
        side * 0.052,
        0.16 + n * 0.044,
        0.104 + n * 0.005,
        0.008,
        0.008,
        0.009,
      );
  }
  if (["pinstripe", "tie", "vest", "badge", "trench"].includes(style)) {
    oval(body, white, 0, 0.425, 0.116, 0.048, 0.077, 0.012);
    box(body, paint(0x831c29), 0, 0.41, 0.13, 0.025, 0.147, 0.009);
  } else {
    turn(body, trim, 0, 0.404, 0.14, 0.037);
    oval(body, metal, 0, 0.404, 0.14, 0.023, 0.03, 0.008);
  }

  const suited = ["tie", "pinstripe", "vest", "badge", "trench"].includes(
    style,
  );
  const edging = paint(
    new T.Color(look.coat).multiplyScalar(1.38).getHex(),
    0.06,
    0.7,
  );
  for (const side of [-1, 1]) {
    const shoulder = oval(
      body,
      outfit.mat,
      side * chest * 0.91,
      0.42,
      -0.002,
      0.097,
      0.078,
      0.096,
    );
    shoulder.geometry = sphere.clone();
    gset.add(shoulder.geometry);
    outfit.fit(shoulder.geometry);
    dress(shoulder, body, "jacket");
    const lapel = new T.BufferGeometry();
    const section = suited
      ? [
          [0.062, 0.54, 0.06],
          [0.148, 0.496, 0.076],
          [0.109, 0.45, 0.129],
          [0.155, 0.445, 0.11],
          [0.008, 0.215, 0.131],
          [0.049, 0.425, 0.153],
        ]
      : [
          [0.061, 0.547, 0.057],
          [0.164, 0.513, 0.064],
          [0.19, 0.47, 0.091],
          [0.142, 0.427, 0.129],
          [0.009, 0.343, 0.149],
          [0.023, 0.455, 0.142],
        ];
    lapel.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        section.flatMap(([x, y, z]) => [x * side, y, z]),
        3,
      ),
    );
    lapel.setAttribute(
      "uv",
      new T.Float32BufferAttribute(
        [0, 1, 1, 1, 0.6, 0.7, 1, 0.6, 0, 0, 0.15, 0.6],
        2,
      ),
    );
    lapel.setIndex([0, 1, 2, 0, 2, 5, 5, 2, 3, 5, 3, 4]);
    lapel.computeVertexNormals();
    const surface = edging as T.MeshStandardMaterial;
    surface.side = T.DoubleSide;
    surface.map = tweed;
    dress(mesh(body, lapel, surface), body, "collar");
    tube(
      body,
      style === "badge" || style === "braid" || style === "plate"
        ? trim
        : leather,
      0.0024,
      ...[section[0], section[5], section[4]].map(([x, y, z]) => [
        x * side,
        y,
        z + 0.004,
      ]),
    );
    if (suited) {
      const collar = new T.BufferGeometry();
      const shirt = paint(0xdfd5c6, 0.01, 0.8) as T.MeshStandardMaterial;
      shirt.side = T.DoubleSide;
      shirt.map = tweed;
      collar.setAttribute(
        "position",
        new T.Float32BufferAttribute(
          [
            [0.059, 0.542, 0.054],
            [0.023, 0.525, 0.096],
            [0.001, 0.49, 0.155],
            [0.046, 0.412, 0.153],
            [0.09, 0.49, 0.11],
          ].flatMap(([x, y, z]) => [x * side, y, z]),
          3,
        ),
      );
      collar.setAttribute(
        "uv",
        new T.Float32BufferAttribute(
          [1, 1, 0.4, 0.9, 0, 0.7, 0.5, 0, 1, 0.6],
          2,
        ),
      );
      collar.setIndex([0, 1, 4, 1, 2, 4, 4, 2, 3]);
      collar.computeVertexNormals();
      mesh(body, collar, shirt);
    } else if (
      !city &&
      ["wrap", "cloak", "stars", "leather", "fur", "feather"].includes(style)
    ) {
      for (let j = 0; j < 3; j++)
        tube(
          body,
          j % 2 ? edging : fabric,
          0.013,
          [side * 0.084, 0.52 - 0.019 * j, 0.018],
          [side * 0.084, 0.496 - 0.019 * j, 0.106],
          [
            -side * 0.032,
            0.459 - 0.022 * j + side * 0.015,
            0.138 + side * 0.006,
          ],
        );
    }
  }
  if (suited) {
    const tie = paint(i === 0 || i === 53 ? 0x621528 : 0x221f23, 0.06, 0.37);
    box(body, tie, 0, 0.457, 0.159, 0.036, 0.038, 0.023).rotation.z = 0.785;
    box(body, tie, 0, 0.368, 0.151, 0.039, 0.159, 0.016);
  }
  const coat = group(body, 0, 0.115, -0.04);
  const long = !city || [0, 2, 3, 56, 57].includes(i);
  const cloth = new T.CylinderGeometry(
    0.156,
    long ? 0.315 : 0.2,
    long ? 0.69 : 0.29,
    34,
    10,
    true,
    0.65,
    tau() - 1.3,
  );
  function tau() {
    return Math.PI * 2;
  }
  cloth.scale(1, 1, 0.7);
  cloth.translate(0, long ? -0.345 : -0.145, 0);
  const silk = new T.MeshStandardMaterial({
    color: look.coat,
    side: T.DoubleSide,
  });
  mats.set("cape", silk);
  for (const material of [fabric, black, leather, silk])
    if (material instanceof T.MeshStandardMaterial) {
      material.map = tweed;
      material.bumpMap = tweed;
      material.bumpScale = 0.0035;
      material.roughness = 0.74;
    }
  const cape = mesh(coat, cloth, silk);
  const hem = cloth.attributes.position,
    rest = hem.array.slice();

  mats.set("portrait", likeness.material);
  const face = mesh(head, likeness.geo, likeness.material);
  face.receiveShadow = false;
  face.castShadow = false;
  const skull = hat === "bald" ? neckline : hair;
  oval(head, skull, 0, 0.009, -0.047, 0.084, 0.111, 0.075);
  oval(head, skull, 0, 0.071, -0.014, 0.078, 0.051, 0.08);

  const hooded = ["hood", "horns", "helm", "wolf"].includes(hat);
  const lockGroups: T.Group[] = [];
  const earrings: T.Group[] = [];
  const metalwork = [15, 33, 48, 49, 51].includes(i) ? metal : trim;
  const strand = paint(
    new T.Color(look.hair).multiplyScalar(1.9).getHex(),
    0.06,
    0.52,
  );
  const border = paint(
    [27, 28, 40, 42, 44].includes(i) ? 0xb7cfe0 : 0xc49143,
    0.65,
    0.37,
  );
  const mane = group(head, 0, 0, -0.013);
  for (const side of [-1, 1]) {
    if (likeness.id < 82)
      oval(head, skin, side * 0.084, -0.014, -0.008, 0.012, 0.024, 0.012);
    if (likeness.id < 82 && female && !hooded) {
      const jewel = group(head, side * 0.087, -0.031, 0.003);
      earrings.push(jewel);
      turn(jewel, trim, 0, -0.008, 0.002, 0.009, 0.0016);
      oval(
        jewel,
        style === "pearl" ? white : metalwork,
        0,
        -0.025,
        0,
        0.0057,
        0.011,
        0.0057,
      );
    }
  }
  if (
    likeness.id < 82 &&
    hat !== "bald" &&
    (!hooded || [12, 14, 21, 27, 28, 37, 45, 56].includes(i))
  ) {
    const weave = locks(i, hooded ? "waves" : hat, look.hair);
    mats.set("weave", weave.mat);
    const styleRoot = group(mane);
    lockGroups.push(styleRoot);
    if (hooded) styleRoot.scale.set(0.92, 0.77, 0.83);
    if (["hat", "cap", "beret"].includes(hat))
      styleRoot.scale.set(0.89, 0.64, 0.85);
    const hairMesh = mesh(styleRoot, weave.geo, weave.mat);
    dress(hairMesh, head, "hair");
    weave.mat.map = likeness.map;
    weave.mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `vec3 strandSample=texture2D(map,vMapUv).rgb;
float tone=dot(strandSample,vec3(.2126,.7152,.0722));
diffuseColor.rgb *= .78 + .62 * smoothstep(.0,.32,tone);
diffuseColor.rgb += min(strandSample,vec3(.14))*.055;`,
      );
    };
    hairMesh.material = weave.mat;
  }
  if (hat === "bald") {
    const scalp = oval(
      head,
      likeness.material,
      0,
      0.048,
      -0.008,
      0.086,
      0.073,
      0.085,
    );
    scalp.geometry = sphere.clone();
    gset.add(scalp.geometry);
    const scalpPos = scalp.geometry.attributes.position;
    const anchorX = i === 52 ? 94 : i === 9 ? 82 : 83;
    for (let n = 0; n < scalpPos.count; n++) {
      const { cols, rows, ix: idx } = likeness;
      scalp.geometry.attributes.uv.setXY(
        n,
        ((idx % cols) + (anchorX + scalpPos.getX(n) * 34) / 180) / cols,
        1 -
          (Math.floor(idx / cols) +
            ((i === 9 ? 35 : 23) * (1 - 0.83 * scalpPos.getY(n))) / 180) /
            rows,
      );
    }
  }
  if (
    [
      9, 11, 13, 17, 22, 27, 29, 31, 34, 36, 43, 45, 49, 62, 65, 66, 74, 75, 79,
    ].includes(likeness.id)
  ) {
    const long = [9, 11, 22, 29, 36].includes(i);
    const strands = new T.BufferGeometry(),
      pts: number[] = [],
      colors: number[] = [];
    const pigment = new T.Color(look.hair);
    for (let n = 0; n < 440; n++) {
      const a = Math.sin(n * 28.871),
        l =
          (long ? 0.069 : 0.022) *
          (0.56 + 0.37 * Math.cos(n * 71)) *
          (1 - a * a * 0.73);
      for (let k = 0; k < 6; k++)
        for (const r of [k / 6, (k + 1) / 6]) {
          const x = 0.069 * a * (1 - 0.18 * r) + 0.003 * sin(n + 6 * r);
          pts.push(
            x,
            -0.1 + 0.043 * a * a - r * l,
            0.071 - 0.047 * a * a + 0.008 * sin(n * 71) - 0.019 * r,
          );
          const f = 0.3 + 1.6 * Math.abs(sin(n + 9 * r));
          colors.push(f * pigment.r, f * pigment.g, f * pigment.b);
        }
    }
    strands.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    strands.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const pigmentMat = new T.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.66,
    });
    gset.add(strands);
    mats.set("beard", pigmentMat);
    head.add(new T.LineSegments(strands, pigmentMat));
  }
  if (["hat", "cap", "beret"].includes(hat)) {
    const h = group(head, 0, i === 0 ? 0.052 : 0.056, 0);
    h.rotation.z = hat === "beret" ? 0.19 : -0.045;
    const officer = i === 58 || i === 55;
    const cloth = officer ? fabric : i === 5 ? leather : black;
    oval(
      h,
      officer ? leather : cloth,
      0,
      0,
      0.028,
      hat === "hat" ? 0.163 : 0.105,
      0.008,
      hat === "hat" ? 0.156 : 0.127,
    );
    if (hat === "hat") {
      profile(
        h,
        cloth,
        [
          [0, 0.106],
          [0.079, 0.089],
          [0.093, 0.074],
          [0.077, 0],
        ],
        1.12,
      );
      profile(
        h,
        leather,
        [
          [0, 0.108],
          [0.024, 0.105],
        ],
        1.12,
      );
    } else {
      oval(h, cloth, 0, 0.025, 0, 0.124, 0.058, 0.122);
      if (officer) {
        profile(
          h,
          black,
          [
            [0.001, 0.115],
            [0.022, 0.119],
          ],
          1.06,
        );
        oval(h, trim, 0, 0.034, 0.127, 0.019, 0.022, 0.004);
        turn(h, border, 0, 0.035, 0.13, 0.012, 0.002);
      }
    }
    h.children.slice(0, 2).forEach((m, j) => {
      if (m instanceof T.Mesh) dress(m, head, j ? "head" : "brim");
    });
  }
  if (hooded) {
    const cowl = mesh(
      head,
      new T.SphereGeometry(0.129, 44, 32, 2.52, 4.38),
      hat === "helm" ? metal : fabric,
      0,
      0.011,
      -0.022,
    );
    cowl.scale.set(0.98, 1.29, 1.09);
    if (hat !== "helm") dress(cowl, head, "head");
    oval(
      head,
      hat === "helm" ? metal : fabric,
      0,
      0.089,
      -0.007,
      0.118,
      0.065,
      0.114,
    );
    for (const side of [-1, 1]) {
      const line = [
        [0, 0.133, 0.06],
        [0.066 * side, 0.083, 0.086],
        [side * 0.093, 0.012, 0.061],
        [side * 0.099, -0.078, 0.033],
        [side * 0.121, -0.153, 0.016],
      ];
      tube(
        head,
        hat === "helm" || style === "braid" ? border : leather,
        0.006,
        ...line,
      );
      tube(
        head,
        fabric,
        0.013,
        ...line.map(([x, y, z]) => [x, y + 0.008, z - 0.016]),
      );
    }
  }
  if (hat === "wolf") {
    for (const side of [-1, 1])
      mesh(
        head,
        new T.ConeGeometry(0.047, 0.128, 6),
        hair,
        0.077 * side,
        0.144,
        -0.02,
      ).rotation.z = -side * 0.31;
  }
  if (hat === "horns")
    for (const s of [-1, 1]) {
      for (let j = 0; j < 20; j++) {
        const q = j / 19;
        const radius = (0.039 - 0.036 * q) * (j % 2 ? 0.94 : 1);
        oval(
          head,
          j % 2 ? black : leather,
          s * (0.064 + 0.105 * sin(q * 2.14)),
          0.067 + 0.142 * q,
          -0.018 - 0.049 * q,
          radius,
          radius,
          radius,
        );
      }
    }
  if (style === "rays" || i === 42 || style === "roses") {
    turn(head, border, 0, 0.028, -0.091, 0.158, 0.005);
    for (let j = -7; j <= 7; j++) {
      const a = j * 0.224;
      mesh(
        head,
        new T.ConeGeometry(0.011, j % 2 ? 0.065 : 0.115, 8),
        border,
        0.165 * sin(a),
        0.028 + 0.165 * cos(a),
        -0.09,
      ).rotation.z = -a;
      if (style === "roses")
        oval(
          head,
          paint(0x781129),
          0.12 * sin(a),
          0.032 + 0.108 * cos(a),
          0.035,
          0.023,
          0.025,
          0.023,
        );
    }
  }
  if (style === "goggles")
    for (const s of [-1, 1]) {
      oval(head, black, s * 0.047, 0.082, 0.08, 0.037, 0.036, 0.025);
      turn(head, trim, s * 0.047, 0.082, 0.105, 0.032, 0.006);
    }
  if (style === "stethoscope") {
    tube(
      body,
      black,
      0.006,
      [-0.068, 0.517, 0],
      [-0.114, 0.462, 0.119],
      [-0.105, 0.339, 0.128],
      [-0.07, 0.277, 0.136],
      [-0.04, 0.326, 0.132],
      [-0.076, 0.495, 0.094],
    );
    tube(
      body,
      black,
      0.006,
      [0.062, 0.518, 0],
      [0.111, 0.433, 0.12],
      [0.121, 0.311, 0.121],
    );
    oval(body, metal, 0.121, 0.3, 0.126, 0.024, 0.024, 0.008);
  }
  if (
    ["chain", "pearl", "stars", "beads", "rays", "cross", "lace"].includes(
      style,
    )
  ) {
    for (let n = 0; n < 27; n++) {
      const a = (n / 26) * pi;
      oval(
        body,
        style === "pearl" ? white : style === "beads" ? leather : border,
        0.146 * cos(a),
        0.49 - 0.125 * sin(a),
        0.041 + 0.105 * sin(a),
        0.009,
        0.009,
        0.008,
      );
    }
    turn(body, border, 0, 0.343, 0.142, 0.024, 0.004);
    oval(body, shine, 0, 0.343, 0.144, 0.012, 0.016, 0.006);
  }
  if (style === "braces")
    for (const s of [-1, 1])
      tube(
        body,
        leather,
        0.016,
        [s * 0.132, 0.061, 0.084],
        [s * 0.128, 0.362, 0.096],
        [s * 0.122, 0.484, 0.083],
        [s * 0.134, 0.481, -0.09],
      );
  if (style === "plate" || style === "badge") {
    for (const s of [-1, 1])
      for (let n = 0; n < 3; n++)
        oval(
          body,
          style === "badge" ? fabric : metalwork,
          s * (chest - 0.024 + n * 0.014),
          0.47 - 0.018 * n,
          0,
          0.079,
          0.031,
          0.123,
        );
    oval(body, border, 0.104, 0.397, 0.121, 0.023, 0.032, 0.006);
  }
  if (["feather", "fur", "vine", "roses"].includes(style))
    for (let j = 0; j < 36; j++) {
      const a = j * 2.399;
      oval(
        body,
        style === "vine" ? paint(0x345431) : j % 2 ? fabric : hair,
        0.179 * cos(a),
        0.45 - 0.023 * (j % 3),
        0.113 * sin(a),
        0.027,
        0.073,
        0.029,
      ).rotation.z = cos(a) * 0.75;
    }
  if (style === "stars" || style === "braid" || style === "pinstripe") {
    for (let n = 0; n < 9; n++)
      for (const s of [-1, 1]) {
        const x = s * (0.038 + n * 0.012);
        tube(
          body,
          style === "pinstripe" ? paint(0x484148) : border,
          0.0014,
          [x * 0.87, 0.12, 0.099 - (0.038 * n) / 9],
          [x, 0.31, 0.127 - (0.035 * n) / 9],
          [x, 0.456, 0.12 - (0.041 * n) / 9],
        );
      }
  }

  const up = vec(0, 1, 0);
  function limb(leg: boolean, side: number) {
    const bones = Array.from({ length: 4 }, (_, j) => {
      const bone = new T.Bone();
      bone.name = [filmId, leg ? "leg" : "arm", side, j].join("_");
      world.add(bone);
      return bone;
    });
    const [a, b, end, joint] = bones;
    const r = leg ? 0.046 + cut.waist * 0.31 : 0.026 + chest * 0.184,
      m = leg ? black : fabric;
    const sleeve = profile(a, leg ? m : outfit.mat, [
      [0, r * 0.91],
      [0.08, r],
      [0.3, r * 0.96],
      [0.76, r * 0.81],
      [0.81, r * 0.91],
      [0.92, r * 0.76],
      [1, r * 0.71],
    ]);
    if (!leg) outfit.fit(sleeve.geometry);
    profile(b, leg ? leather : weaveMat, [
      [0, r * 0.71],
      [0.22, r * 0.84],
      [0.58, r * 0.69],
      [0.85, r * 0.55],
      [1, r * 0.59],
    ]);
    profile(b, leg ? black : trim, [
      [0.83, r * 0.65],
      [0.875, r * 0.65],
    ]);
    oval(joint, m, 0, 0, 0, r * 0.75, r * 0.78, r * 0.78);
    if (leg) {
      oval(end, leather, 0, -0.021, 0.038, 0.071, 0.055, 0.139);
      oval(end, black, 0, -0.06, 0.04, 0.074, 0.022, 0.147);
      box(end, trim, 0, -0.009, 0.095, 0.073, 0.012, 0.018);
    } else {
      oval(end, skin, 0, -0.015, 0.009, 0.038, 0.047, 0.034);
      for (let j = 0; j < 4; j++)
        oval(
          end,
          skin,
          0.012 * side,
          0.012 - j * 0.017,
          0.031,
          0.023,
          0.009,
          0.016,
        );
      oval(end, skin, -side * 0.027, 0.001, 0.019, 0.016, 0.028, 0.018);
    }
    return {
      end,
      joint,
      move(start: T.Vector3, goal: T.Vector3) {
        const axis = goal.clone().sub(start),
          len = leg ? cut.leg * (0.512 + cut.turn * 0.017) : cut.upper,
          lower = leg ? cut.leg - len : 0.294 + (cut.upper - 0.315) * 0.68,
          d = T.MathUtils.clamp(
            axis.length(),
            Math.abs(len - lower) + 0.0001,
            len + lower - 0.0001,
          ),
          along = (len * len - lower * lower + d * d) / (2 * d);
        axis.normalize();
        const target = start.clone().addScaledVector(axis, d);
        const pole = leg
          ? vec(side * 0.24, 0, 1)
          : vec(side * 0.6, -0.84, -0.71);
        pole.addScaledVector(axis, -pole.dot(axis)).normalize();
        const mid = start
          .clone()
          .lerp(target, along / d)
          .addScaledVector(
            pole,
            Math.sqrt(Math.max(0, len * len - along * along)),
          );
        function connect(o: Obj, s: T.Vector3, e: T.Vector3) {
          o.position.copy(s);
          o.quaternion.setFromUnitVectors(up, e.clone().sub(s).normalize());
          o.scale.y = e.distanceTo(s);
        }
        connect(a, start, mid);
        connect(b, mid, target);
        joint.position.copy(mid);
        end.position.copy(target);
      },
    };
  }
  const arms = [limb(false, -1), limb(false, 1)],
    legs = [limb(true, -1), limb(true, 1)];
  const hand = arms[1].end,
    gear = group(hand),
    power = group(hand);
  const axes = ["hammer", "stone", "gavel"],
    strike = axes.includes(tool);
  if (strike) {
    box(gear, leather, 0, 0.115, 0, 0.032, 0.42, 0.032);
    box(
      gear,
      tool === "gavel" ? leather : metal,
      0,
      0.306,
      0,
      0.102,
      0.107,
      0.253,
    );
    for (const s of [-1, 1])
      box(gear, trim, 0, 0.306, s * 0.093, 0.109, 0.115, 0.014);
    box(scene, black, 0.33, 0.62, 0.49, 0.5, 0.13, 0.31);
    box(scene, metal, 0.33, 0.697, 0.49, 0.53, 0.028, 0.35);
    box(scene, leather, 0.33, 0.27, 0.49, 0.31, 0.59, 0.22);
  } else if (tool === "rifle" || tool === "scope") {
    const gun = tool === "rifle";
    box(gear, gun ? leather : trim, 0, 0.038, 0.02, 0.057, 0.074, 0.39);
    tube(gear, metal, 0.019, [0, 0.059, 0.13], [0, 0.059, gun ? 0.75 : 0.45]);
    if (gun) {
      tube(gear, black, 0.035, [0, 0.114, -0.065], [0, 0.114, 0.194]);
      box(gear, black, 0, 0, 0.12, 0.033, 0.125, 0.061);
    }
  } else if (tool === "cane") {
    tube(gear, black, 0.014, [0, 0, 0], [0, -1.13, 0]);
    oval(gear, trim, 0, 0.028, 0, 0.043, 0.039, 0.043);
  } else if (tool === "bow") {
    tube(
      gear,
      trim,
      0.014,
      [0, -0.435, -0.133],
      [0, -0.208, -0.008],
      [0, 0, 0],
      [0, 0.21, -0.008],
      [0, 0.435, -0.133],
    );
  } else if (tool === "lamp") {
    box(gear, leather, 0, -0.16, 0, 0.145, 0.2, 0.137);
    box(gear, shine, 0, -0.16, 0, 0.152, 0.135, 0.14);
    turn(gear, trim, 0, -0.056, 0, 0.057);
  } else if (tool === "shield" || tool === "ash") {
    oval(gear, metal, 0, 0, 0.063, 0.254, 0.334, 0.061);
    oval(gear, leather, 0, 0, 0.096, 0.22, 0.29, 0.047);
    turn(gear, trim, 0, 0, 0.145, 0.14, 0.012);
    oval(gear, trim, 0, 0, 0.14, 0.051, 0.056, 0.031);
  } else if (i === 54) {
    box(gear, leather, 0, 0, 0.031, 0.209, 0.126, 0.101);
    oval(gear, metal, 0, 0, 0.099, 0.056, 0.056, 0.064);
    oval(gear, black, 0, 0, 0.147, 0.044, 0.044, 0.026);
  } else if (tool === "lens" || tool === "mirror") {
    turn(gear, trim, 0, 0.162, 0, 0.101, 0.01);
    tube(gear, trim, 0.011, [0, -0.03, 0], [0, 0.064, 0]);
    oval(gear, paint(0x5ea8b1, 0.42, 0.15), 0, 0.162, 0, 0.09, 0.09, 0.008);
  } else if (tool === "star" || tool === "moon" || tool === "echo") {
    oval(gear, shine, 0, 0.098, 0, 0.07, 0.07, 0.07);
    turn(gear, trim, 0, 0.098, 0, 0.091, 0.005).rotation.y = 0.52;
    turn(gear, trim, 0, 0.098, 0, 0.107, 0.004).rotation.x = 0.94;
  } else if (tool === "flask") {
    oval(gear, shine, 0, 0.033, 0, 0.066, 0.081, 0.066);
    profile(gear, metal, [
      [0.08, 0.04],
      [0.151, 0.025],
      [0.155, 0.036],
      [0.17, 0.036],
    ]);
  } else {
    const emblem = group(gear, 0, 0.042, 0.026);
    const svg = new SVGLoader().parse(
      '<svg xmlns="http://www.w3.org/2000/svg"><path d="' +
        shapes[tool] +
        '"/></svg>',
    );
    for (const path of svg.paths)
      for (const sub of path.subPaths) {
        const dots = sub
          .getPoints(8)
          .filter((v, j, arr) => !j || v.distanceTo(arr[j - 1]) > 0.001);
        if (dots.length > 1)
          tube(
            emblem,
            trim,
            0.008,
            ...dots.map((p) => [p.x * 0.009, -p.y * 0.009, 0]),
          );
      }
    if (["book", "map", "vote", "letter", "scroll"].includes(tool))
      box(gear, leather, 0, 0.12, 0.014, 0.336, 0.23, 0.023);
  }
  const shaft = group(world);
  if (tool === "bow") {
    tube(shaft, metal, 0.006, [0, 0, -0.63], [0, 0, 0.12]);
    mesh(
      shaft,
      new T.ConeGeometry(0.019, 0.065, 6),
      trim,
      0,
      0,
      0.13,
    ).rotation.x = pi / 2;
  }
  const stringGeo = new T.BufferGeometry().setFromPoints([vec(), vec(), vec()]);
  const stringMat = new T.LineBasicMaterial({ color: 0xffe6bc });
  const bowstring = add(world, new T.Line(stringGeo, stringMat));
  bowstring.visible = tool === "bow";
  const light = add(power, new T.PointLight(accent, 0, 1.8), 0, 0.09, 0.06);
  const halo = turn(power, shine, 0, 0.054, 0.03, 0.165, 0.003);
  const particles = new T.InstancedMesh(sphere, core, 64);
  power.add(particles);
  const tmp = new T.Object3D();
  if (tool === "ash" || tool === "shield") gear.scale.setScalar(0.78);

  const atmosphere = new T.Color(accent).multiplyScalar(0.022);
  scene.fog = new T.FogExp2(atmosphere, 0.087);
  scene.background = atmosphere;
  add(scene, new T.HemisphereLight(0xffeddb, 0x687492, 0.87));
  const key = add(scene, new T.DirectionalLight(0xffdfc1, 2.04), 2.6, 4, 3.8);
  key.castShadow = true;
  key.shadow.mapSize.set(
    size === 1080 ? 1024 : 512,
    size === 1080 ? 1024 : 512,
  );
  Object.assign(key.shadow.camera, {
    left: -1.6,
    right: 1.6,
    top: 2.6,
    bottom: -2,
    near: 0.1,
    far: 12,
  });
  key.shadow.normalBias = 0.008;
  key.shadow.bias = -0.0006;
  add(scene, new T.PointLight(accent, 15, 6), -1.11, 1.73, -0.84);
  add(scene, new T.PointLight(0x9acfff, 5, 5), 1.69, 2, -0.68);
  const floor = mesh(
    scene,
    new T.CylinderGeometry(2.06, 2.09, 0.1, 80),
    paint(0x232530, 0.29, 0.49),
    0,
    -0.055,
    0,
  );
  for (const r of [0.93, 1.01, 1.86])
    turn(scene, trim, 0, 0, 0, r, 0.005).rotation.x = pi / 2;
  const base = floor.material as T.MeshStandardMaterial;
  base.map = stone;
  base.bumpMap = stone;
  base.bumpScale = 0.022;
  base.roughnessMap = stone;
  base.roughness = 0.92;
  const bg = texture(el, true);
  const backdrop = new T.PlaneGeometry(19.8, 6.6);
  const uv = backdrop.attributes.uv;
  const row = city ? 0 : council ? 1 : 2;
  for (let n = 0; n < uv.count; n++)
    uv.setY(n, (2 - row + 0.033 + uv.getY(n) * 0.934) / 3);
  const sky = new T.MeshBasicMaterial({
    map: bg,
    color: 0xbbbdcd,
    toneMapped: false,
    fog: false,
  });
  mats.set("environment", sky);
  const panel = mesh(scene, backdrop, sky, 0, 1.93, -5.7);
  panel.castShadow = false;
  add(scene, new T.DirectionalLight(accent, 1.46), -1, 2, -3);
  const dust = new T.InstancedMesh(sphere, shine, 125);
  scene.add(dust);
  let elapsed = 0;
  let tick = 0,
    start = 0,
    last = -90;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  function render(t: number) {
    const prep = smooth((t - 0.12 - cut.ease * 0.4) / (1.18 - cut.ease * 0.4)),
      q = smooth((t - 1.42) / (strike ? 0.54 : 0.86)),
      reset = smooth((t - 3.08 - cut.ease * 0.5) / (1.46 - cut.ease * 0.5));
    const active = q * (1 - reset),
      step = smooth((t - 0.34) / 0.83) - smooth((t - 3.55) / 0.91);
    const blast = Math.max(0, (t - (strike ? 1.95 : 2.28)) / 0.95),
      flash = smooth((t - (strike ? 1.87 : 2.2)) / 0.14) * (1 - smooth(blast));
    const [a, b, e, f, tilt, crouch] = [20, 66, -16, 66, 0, 2].map((v, n) =>
      mix(mix(mix(v, wind[n], prep), action[n], q), v, reset),
    );
    body.position.set(
      0.033 * sin(t * 1.366),
      cut.leg + 0.052 - 0.0064 * crouch + 0.009 * sin(t * 2.73),
      0.065 * step,
    );
    body.scale.y =
      0.97 +
      (cut.upper - 0.315) * 1.25 +
      0.0038 * sin(t * 2.73 + i * 0.47) -
      0.006 * flash;

    body.rotation.set(tilt * 0.015, cut.turn * active, 0.032 * sin(t * 1.366));
    body.updateMatrixWorld();
    head.rotation.set(
      -tilt * 0.01 + active * b * 0.003,
      -cut.turn * 0.82 * active - 0.12 + 0.08 * sin(t * 2.73),
      -0.055 * step,
    );
    const close = 1 - smooth((t - 0.68) / 1.27) + smooth((t - 3.66) / 0.94);
    likeness.animate(t, active, flash);
    const facePose = likeness.pose.clone();
    const match = new T.Quaternion()
      .setFromEuler(new T.Euler(-0.035, 0.13, 0.0))
      .multiply(facePose);
    head.quaternion.slerp(match, 0.95 * close);
    const signature = likeness.id + 1;
    head.rotateY(0.11 * Math.sin(t * 2.73 + signature) * active);
    head.rotateX(0.053 * Math.cos(t * 4.098 + signature * 0.73) * active);
    for (let j = 0; j < lockGroups.length; j++)
      lockGroups[j].rotation.z =
        (0.011 + (i % 5) * 0.002) * sin(t * 4.098 + j * 0.31) +
        0.018 * active -
        flash * 0.038;
    for (const jewel of earrings)
      jewel.rotation.z = sin(t * 5.464) * 0.12 - 0.22 * active;
    for (let n = 0; n < hem.count; n++) {
      const w = Math.abs(rest[n * 3 + 1]);
      hem.setXYZ(
        n,
        rest[n * 3] + 0.057 * w * sin(4 * t + rest[n * 3] * 9),
        rest[n * 3 + 1] * (1 - crouch * 0.007),
        rest[n * 3 + 2] -
          w * (0.068 + step * 0.077 + 0.06 * sin(t * 5 + rest[n * 3] * 11)),
      );
    }
    hem.needsUpdate = true;
    for (const [k, s] of [
      [0, -1],
      [1, 1],
    ]) {
      const foot = vec(
        s * (cut.waist * 0.86 + Math.abs(cut.turn) * 0.14 * step),
        0.081 + (s === cut.lead ? 0.08 + cut.ease * 0.06 * sin(step * pi) : 0),
        s *
          cut.lead *
          (0.025 + (s === cut.lead ? 0.21 + cut.ease * 0.2 : 0.078) * step),
      );
      legs[k].move(body.localToWorld(vec(cut.waist * 0.59 * s, 0, 0)), foot);
      legs[k].end.rotation.y = s * 0.21;
      const shoulder = body.localToWorld(vec(s * chest, 0.427, 0));
      const dx = k ? a : e,
        dy = k ? b : f;
      const side = dx * s < 0 ? 0.42 : 0.09;
      const target = shoulder
        .clone()
        .add(
          vec(
            -s * (side * step + 0.021) + dx * 0.001,
            -dy * 0.0083,
            Math.max(0.071, Math.abs(dx) * 0.0085) + 0.1 * step,
          ),
        );
      target.y +=
        0.038 *
        active *
        sin((2 + (likeness.id % 4)) * t + likeness.id * 0.67 + s);
      const part = Number(el.dataset.cue);
      if (cues[part]) {
        const t0 = (t - 1.42) * Math.PI,
          pulse = active * Math.sin(t0);
        if ([0, 4, 5, 20].includes(part)) target.x += s * 0.095 * pulse;
        if ([1, 2, 3, 6, 13, 18].includes(part) && k)
          target.x += 0.091 * active * sin(t0 * 2);
        if ([14, 15, 17, 23].includes(part))
          target.y += 0.045 * active * sin(t0 * 2 + s);
        if ([7, 8, 9, 11, 12, 16, 19, 21, 22].includes(part))
          target.z += 0.08 * pulse;
      }
      if (dx * s > 0 && Math.abs(dx) > 40) target.x += s * 0.13 * active;
      if (tool === "rifle" || tool === "scope")
        target.lerp(
          body.localToWorld(vec(0.085, k ? 0.524 : 0.555, k ? 0.18 : 0.46)),
          active,
        );
      if (tool === "bow")
        target.lerp(
          body.localToWorld(vec(0.066, 0.469, k ? 0.692 : 0.116)),
          active,
        );
      if (i === 54)
        target.lerp(body.localToWorld(vec(s * 0.073, 0.65, 0.219)), active);
      if (tool === "violin" && k) target.y += 0.117 * active * sin(t * 12);
      if (strike) target.lerp(vec(0.29, 0.807, 0.278), active);
      if (i === 2)
        target.lerp(vec(0.125 * s, 0.572 + 0.045 * sin(t * 17), 0.53), active);
      if ((tool === "shield" || tool === "ash") && k)
        target.lerp(vec(0.19, 0.984, 0.475), active);
      if (i === 58 && !k) target.lerp(vec(-0.028, 0.948, 0.484), active);
      if (i === 0 && k) target.y = Math.max(target.y, 1.14);
      const recoil = sin(Math.PI * blast) * Math.exp(-2.8 * blast);
      if (k) {
        if (["rifle", "scope", "bow"].includes(tool))
          target.z -= 0.155 * recoil;
        if (["shield", "ash", "ice", "heal"].includes(tool))
          target.z += 0.125 * flash;
        if (
          ["thread", "weave", "ink", "mirror", "star", "moon", "echo"].includes(
            tool,
          )
        ) {
          target.x += 0.112 * active * cos(t * 5);
          target.y += 0.076 * active * sin(t * 5);
        }
        if (["book", "map", "vote", "letter", "scroll"].includes(tool))
          target.y += 0.086 * flash;
      }
      arms[k].move(shoulder, target);
      if (!k) arms[k].end.rotation.z = cut.turn * active;
    }
    clothPanel.animate(
      t,
      step,
      crouch,
      legs.map(({ joint, end }) => [
        body.worldToLocal(joint.position.clone()),
        body.worldToLocal(end.position.clone()),
      ]),
    );
    gear.rotation.set(
      strike
        ? mix(-0.69, 1.81, active)
        : tool === "flask"
          ? active * 1.35
          : tool === "rifle"
            ? -flash * 0.084
            : 0,
      tool === "bow"
        ? 0
        : tool === "rifle" || tool === "scope"
          ? -0.24 * active
          : 0.27,
      tool === "key" || tool === "gear" || tool === "sand" ? active * pi : 0,
    );
    if (tool === "bow") {
      const h = hand.position,
        nock = arms[0].end.position
          .clone()
          .lerp(h.clone().add(vec(0, 0, -0.13)), smooth((t - 2.27) * 6));
      stringGeo.setFromPoints([
        h.clone().add(vec(0, -0.435, -0.133)),
        nock,
        h.clone().add(vec(0, 0.435, -0.133)),
      ]);
      shaft.position.copy(h);
      shaft.position.z += blast * 6;
      shaft.visible = blast < 0.48;
    }
    power.position.set(0, 0, 0);
    if (strike) power.position.set(0.07, -0.12, 0.25);
    if (tool === "rifle") power.position.set(-0.164, 0.13, 0.725);
    if (tool === "bow") power.position.z = blast * 2;
    if (tool === "lamp") power.position.y = -0.19;
    if (tool === "bell") power.position.y = 0.36;
    if (tool === "fire" || tool === "moon" || tool === "star")
      power.position.y = 0.24;
    if (tool === "violin" || tool === "ink" || tool === "quill")
      power.position.x = 0.13 * sin(t * 12);
    light.intensity = 0.016 + active * 0.095 + flash * (i === 54 ? 1.9 : 0.5);
    halo.visible = flash > 0.02 && !city;
    halo.scale.setScalar(0.32 + blast * 2.62);
    halo.rotation.y = t * 1.8;
    particles.visible = flash > 0.015;
    for (let n = 0; n < 64; n++) {
      const radius = blast * (0.35 + (0.48 * (n % 7)) / 7);
      tmp.position.set(
        radius * cos(n * 2.4),
        0.065 + radius * sin(n * 2.4) - blast * blast * 0.33,
        radius * sin(n * 5.7),
      );
      tmp.scale.setScalar(0.008 * flash);
      tmp.updateMatrix();
      particles.setMatrixAt(n, tmp.matrix);
    }
    particles.instanceMatrix.needsUpdate = true;
    for (let n = 0; n < 125; n++) {
      tmp.position.set(
        sin(n * 38) * 2.34,
        (n * 1.318 + 10 + t * (city ? -1.5 : 0.14)) % 3.1,
        -0.7 + 1.76 * cos(n * 1.55),
      );
      tmp.scale.set(0.002, city ? 0.031 : 0.003, 0.002);
      tmp.updateMatrix();
      dust.setMatrixAt(n, tmp.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
    const yaw = mix(
      0.35 +
        0.19 * sin(t * 1.366 + filmId * 0.36) +
        cut.turn * 0.25 * active +
        active * (tool === "rifle" || tool === "bow" ? 0.55 : 0.13),
      0.125 + 0.062 * sin(t * 1.366),
      close,
    );
    camera.position.set(
      4.14 * sin(yaw),
      1.27 + 0.29 * cos(t * 1.366),
      4.14 * cos(yaw),
    );
    const focus = body.localToWorld(vec(0, 0.611, 0.016));
    camera.position.y = mix(camera.position.y, focus.y + 0.033, close);
    camera.lookAt(
      mix(0.025, focus.x, close),
      mix(0.915 - 0.081 * active, focus.y, close),
      mix(0.134, focus.z, close),
    );
    camera.zoom =
      1.008 + 0.063 * active + close * (3.39 + 0.19 * sin(t * 1.366));
    camera.zoom +=
      flash * 0.019 - active * (Math.min(b, f) < -20 ? 0.137 : 0.051);
    camera.updateProjectionMatrix();
    panel.position.x = -4 * sin(yaw);
    panel.rotation.y = yaw * 0.67;
    panel.position.y = 1.68 - 0.49 * close;
    el.dataset.identity = likeness.map.image && bg.image ? "ready" : "loading";

    if (gpu!.domElement.width !== size) gpu!.setSize(size, size, false);
    gpu!.render(scene, camera);
    out.setTransform(size / 720, 0, 0, size / 720, 0, 0);
    out.drawImage(gpu!.domElement, 0, 0, 720, 720);
    const falloff = out.createRadialGradient(360, 332, 184, 360, 360, 509);
    falloff.addColorStop(0, "rgba(3,3,14,0)");
    falloff.addColorStop(1, "rgba(0,0,10,.78)");
    out.fillStyle = falloff;
    out.fillRect(0, 0, 720, 720);
    el.dataset.render = "3d";
    el.dataset.frame = String(Math.round(t * 1000));
  }
  let visible = false;
  function run(t: number) {
    if (!start || !bg.image || !likeness.map.image) start = t;
    if (t - last >= 32) {
      if (!start || !bg.image || !likeness.map.image) elapsed = 0;
      else elapsed = (elapsed + Math.min(105, t - last) * rate) % 4600;
      render(elapsed / 1000);
      last = t;
    }
    tick = requestAnimationFrame(run);
  }
  let rate = 1,
    controlled = false;
  function control(e: Event) {
    const { r, at } = (e as CustomEvent).detail;
    controlled = true;
    rate = r;
    if (at != null) elapsed = at;
    sync();
  }
  el.addEventListener("screening", control);
  function sync() {
    cancelAnimationFrame(tick);
    if (!visible || document.hidden) return;
    if (controlled && rate === 0) {
      render(elapsed / 1000);
      if (!bg.image || !likeness.map.image) tick = requestAnimationFrame(sync);
    } else if (!controlled && media.matches) {
      render(2.42);
      if (!bg.image || !likeness.map.image) tick = requestAnimationFrame(sync);
    } else tick = requestAnimationFrame(run);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(el);
  document.addEventListener("visibilitychange", sync);
  media.addEventListener("change", sync);
  return () => {
    el.removeEventListener("screening", control);
    observer.disconnect();
    cancelAnimationFrame(tick);
    media.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    gset.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    particles.dispose();
    dust.dispose();
    key.shadow.dispose();
    stringGeo.dispose();
    stringMat.dispose();
    gpu.renderLists.dispose();
    gpu.clear();
  };
}
