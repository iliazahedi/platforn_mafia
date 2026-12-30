import * as T from "three";
import { useEffect, useRef, useState } from "react";
import { data, tri } from "./faces.json";
import { Portrait } from "./cinema";

// Front-facing scan. Interpolate landmark depths over the facial triangles.
function scan(film: number) {
  const n = 256,
    depth = new Float32Array(n * n).fill(NaN),
    pts = (data[film] || data[0]!).map(([x, y, z]) => [
      (x * n) / 10000,
      (y * n) / 10000,
      0.165 - z / 10000,
    ]);
  for (let i = 0; i < tri.length; i += 3) {
    const [[x, y, z], [u, v, w], [a, b, c]] = tri
      .slice(i, i + 3)
      .map((e) => pts[e[0]]);
    const det = (v - b) * (x - a) + (a - u) * (y - b);
    if (Math.abs(det) < 0.00001) continue;
    for (let j = Math.floor(Math.min(y, v, b)); j <= Math.max(y, v, b); j++)
      for (let k = Math.floor(Math.min(x, u, a)); k <= Math.max(x, u, a); k++) {
        const h = ((v - b) * (k - a) + (a - u) * (j - b)) / det,
          l = ((b - y) * (k - a) + (x - a) * (j - b)) / det;
        if (h >= 0 && l >= 0 && h + l <= 1)
          depth[j * n + k] = h * z + l * w + (1 - h - l) * c;
      }
  }
  return (x: number, y: number, d: number) => {
    let sum = 0,
      count = 0;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const val = depth[(Math.round(n * y) + j) * n + Math.round(n * x) + i];
        if (Number.isFinite(val)) {
          sum += val;
          count++;
        }
      }
    if (!data[film])
      return (
        d +
        (film === 48 ? 0.28 : 0.18) *
          Math.exp(
            -(
              (x - 0.51) ** 2 / 0.013 +
              (y - (film === 48 ? 0.66 : 0.52)) ** 2 / 0.042
            ),
          )
      );
    return count ? T.MathUtils.lerp(d, sum / count, count / 9) : d;
  };
}
export function plate(film: number) {
  return {
    className: film ? "film" + Math.floor(film / 12) : "donImage",
    style: {
      backgroundPosition:
        ((film % 4) * 100) / 3 + "% " + Math.floor((film % 12) / 4) * 50 + "%",
    },
  };
}
export function Studio({ film = 0 }: { film?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("webgl2", { antialias: true, alpha: true });
    if (!ctx) return;
    const renderer = new T.WebGLRenderer({
      canvas,
      context: ctx,
      alpha: true,
      antialias: true,
    });
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.01, 8);
    camera.position.z = 3;
    scene.background = new T.Color(0x151519);
    const texture = new T.TextureLoader().load(
      getComputedStyle(canvas).backgroundImage.split('"')[1],
      () => {
        if (!done) draw(0);
      },
    );
    if (film) {
      texture.repeat.set(0.245, 0.326);
      texture.offset.set(
        (film % 4) * 0.25 + 0.0025,
        (2 - Math.floor((film % 12) / 4)) / 3 + 0.0036,
      );
    }
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    const coat = new T.MeshStandardMaterial({
      map: texture,
      emissiveMap: texture,
      emissive: 0xffffff,
      emissiveIntensity: 0.59,
      roughness: 0.83,
      side: T.DoubleSide,
    });
    const head = new T.Group();
    scene.add(head);
    const meshes: T.BufferGeometry[] = [];
    function build(
      parent: T.Object3D,
      lines: number[][],
      form: (x: number, y: number, r: number) => number,
      cols = 100,
      rows = 110,
    ) {
      const g = new T.BufferGeometry(),
        p = [],
        uv = [],
        ix = [];
      for (let j = 0; j <= rows; j++) {
        const y = T.MathUtils.lerp(
          lines[0][0],
          lines[lines.length - 1][0],
          j / rows,
        );
        let k = 1;
        while (k < lines.length - 1 && lines[k][0] < y) k++;
        const [a, b, c] = lines[k - 1],
          [d, e, f] = lines[k],
          q = (y - a) / (d - a);
        for (let i = 0; i <= cols; i++) {
          const r = i / cols,
            x = T.MathUtils.lerp(b + q * (e - b), c + q * (f - c), r);
          p.push(x - 0.5, 0.5 - y, form(x, y, r * 2 - 1));
          uv.push(x, 1 - y);
          const h = j * (cols + 1) + i;
          if (i && j)
            ix.push(h - cols - 2, h - 1, h, h - cols - 2, h, h - cols - 1);
        }
      }
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      meshes.push(g);
      parent.add(new T.Mesh(g, coat));
    }
    const sample = scan(film);
    if (film) {
      const points = data[film],
        cx = points ? points[1][0] / 10000 : 0.51,
        cy = points ? points[1][1] / 10000 : 0.49;
      const width = points
        ? Math.abs(points[454][0] - points[234][0]) / 16000
        : 0.35;
      const jaw = points ? points[152][1] / 10000 : 0.75;
      build(
        head,
        [
          [0, 0, 1],
          [1, 0, 1],
        ],
        (x, y) => {
          const dx = (x - cx) / width,
            dy = (y - cy) / 0.47;
          const round = Math.max(0, 1 - dx * dx - dy * dy);
          const skull = 0.175 * Math.sqrt(round) - 0.047;
          const neck = -0.046 + 0.085 * Math.exp(-dx * dx * 2);
          const shoulders = -0.106 + 0.115 * Math.exp(-((x - 0.5) ** 2) / 0.26);
          const collar = T.MathUtils.smoothstep(y, jaw - 0.12, jaw + 0.12);
          const base = T.MathUtils.lerp(
            skull,
            Math.max(neck, shoulders),
            collar,
          );
          const z = sample(x, y, base);
          return T.MathUtils.lerp(
            -0.18,
            z,
            T.MathUtils.smoothstep(Math.min(x, 1 - x), 0, 0.19),
          );
        },
        160,
        160,
      );
    } else {
      build(
        scene,
        [
          [0.558, 0.365, 0.631],
          [0.638, 0.31, 0.681],
          [0.678, 0.253, 0.746],
          [0.752, 0, 1],
          [1, 0, 1],
        ],
        (x, y, r) =>
          -0.09 +
          0.046 * (1 - r * r) +
          0.034 * Math.exp(-((x - 0.51) ** 2) / 0.012),
      );
      build(
        head,
        [
          [0.224, 0.32, 0.685],
          [0.286, 0.26, 0.713],
          [0.34, 0.253, 0.725],
          [0.386, 0.28, 0.707],
          [0.476, 0.296, 0.692],
          [0.511, 0.323, 0.677],
          [0.572, 0.348, 0.652],
          [0.631, 0.39, 0.61],
          [0.66, 0.47, 0.54],
          [0.666, 0.5, 0.51],
        ],
        (x, y, r) =>
          sample(x, y, 0.117 * Math.sqrt(Math.max(0, 1 - r * r)) - 0.006),
      );
      build(
        head,
        [
          [0.004, 0.429, 0.579],
          [0.03, 0.389, 0.635],
          [0.08, 0.354, 0.661],
          [0.145, 0.307, 0.68],
          [0.216, 0.282, 0.7],
          [0.24, 0.281, 0.702],
        ],
        (x, y, r) =>
          0.177 * Math.sqrt(1 - r * r) +
          0.025 -
          0.035 * Math.exp(-((x - 0.503) ** 2) / 0.002),
        96,
        50,
      );
      build(
        head,
        [
          [0.204, 0.414, 0.661],
          [0.217, 0.25, 0.766],
          [0.231, 0.195, 0.807],
          [0.25, 0.164, 0.824],
          [0.265, 0.15, 0.827],
        ],
        (x, y, r) => 0.178 + 0.098 * (1 - r * r),
        96,
        18,
      );
    }
    // Curved underside behind the temples and in front of the hairline.
    const brim = new T.CylinderGeometry(0.343, 0.339, 0.008, 96);
    const ring = new T.MeshStandardMaterial({
      color: 0x190f0c,
      roughness: 0.92,
      side: T.DoubleSide,
    });
    const underside = new T.Mesh(brim, ring);
    underside.position.set(-0.011, 0.225, -0.084);
    underside.rotation.x = -0.229;
    underside.scale.z = 0.87;
    if (!film) head.add(underside);
    const backdrop = new T.PlaneGeometry(1.2, 1.2);
    const wall = new T.ShaderMaterial({
      uniforms: { plate: { value: texture } },
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D plate;varying vec2 v;
void main(){
vec2 s=vec2(v.x<.5?.012+v.x*.241:.868+(v.x-.5)*.24,.32+.65*v.y);
vec3 light=vec3(0.);
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)light+=texture2D(plate,s+vec2(float(i),float(j))*.006).rgb;
gl_FragColor=vec4(light*.071,1.);
#include <colorspace_fragment>
}`,
    });
    const room = new T.Mesh(backdrop, wall);
    room.position.z = -0.8;
    if (!film) scene.add(room);
    const key = new T.DirectionalLight(0xffdfb5, 1.15);
    key.position.set(-2, 3, 3);
    scene.add(key, new T.HemisphereLight(0xfff4e3, 0x776a6c, 0.55));
    const rim = new T.DirectionalLight(0x9acfff, 1.25);
    rim.position.set(4, 1, -1);
    scene.add(rim);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pointer = 0,
      last = -100,
      id = 0,
      done = false;
    function draw(t: number) {
      const u = still ? 0 : t / 1000;
      head.rotation.y = 0.048 * Math.sin(u * 0.83 + film * 0.7) + pointer;
      head.rotation.x =
        0.021 * Math.cos(u * 1.6) +
        0.042 * Math.exp(-(((u % 8) - 4) ** 2) / 0.28);
      head.position.y = 0.0025 * Math.sin(u * 2);
      key.intensity = 1.08 + 0.13 * Math.cos(u * 1.1);
      camera.zoom =
        (film ? 1.09 : 1.03) + 0.16 * (1 - Math.cos((u * Math.PI) / 4));
      camera.position.y = (camera.zoom - 1) * 0.19;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      canvas.dataset.render = "ready";
    }
    const start = performance.now();
    function run(t: number) {
      if (!document.hidden && texture.image && t - last > 40) {
        last = t;
        draw(t - start);
      }
      id = requestAnimationFrame(run);
    }
    canvas.onpointermove = (e) => {
      pointer = (e.offsetX / canvas.clientWidth - 0.5) * 0.24;
    };
    canvas.onpointerleave = () => (pointer = 0);
    run(start);
    return () => {
      done = true;
      cancelAnimationFrame(id);
      brim.dispose();
      ring.dispose();
      backdrop.dispose();
      wall.dispose();
      meshes.forEach((g) => g.dispose());
      texture.dispose();
      coat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.onpointermove = canvas.onpointerleave = null;
    };
  }, [film]);
  return (
    <canvas
      className={plate(film).className + " closeFrame"}
      style={plate(film).style}
      data-close={film}
      ref={ref}
      width={1080}
      height={1080}
      aria-label="نمای نزدیک سه‌بعدی"
    />
  );
}
export function DonPreview() {
  const ref = useRef<HTMLDialogElement>(null),
    [tab, set] = useState(-1);
  return (
    <>
      <button
        className="donLaunch"
        onClick={() => {
          set(0);
          ref.current!.showModal();
        }}
      >
        <span className="donImage" />
        <span>
          ▶ پدرخوانده<small>نمای نزدیک سینمایی و اجرای تمام‌قد</small>
        </span>
      </button>
      <dialog className="donBox" ref={ref} onClose={() => set(-1)}>
        <div className="row">
          <strong>پدرخوانده</strong>
          <button onClick={() => ref.current!.close()}>بستن ×</button>
        </div>
        {tab === 0 ? (
          <span className="donImage" role="img" aria-label="پرترهٔ پدرخوانده" />
        ) : tab === 1 ? (
          <Studio />
        ) : tab === 2 ? (
          <Portrait i={0} />
        ) : null}
        <div className="row">
          {["پرتره", "نمای سه‌بعدی", "اجرای قدرت"].map((t, j) => (
            <button key={t} aria-pressed={tab === j} onClick={() => set(j)}>
              {t}
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
