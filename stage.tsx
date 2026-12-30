import { cues, performanceFor } from "./perform";
import { theater } from "./theater";
import { useEffect, useRef } from "react";
import { moves, type Pose } from "./motions";
import { prop } from "./props";
import "./stage.css";
type P = [number, number];
const { sin, cos, hypot, PI } = Math,
  tau = 2 * PI;
const fade = (v: number) => {
  const u = Math.max(0, Math.min(1, v));
  return u * u * (3 - 2 * u);
};
const mix = (a: number, b: number, q: number) => a + (b - a) * q;
const pathCache = new Map<string, Path2D>();
function play(el: HTMLCanvasElement, i: number) {
  const c = el.getContext("2d")!,
    [, hat, item, ready, strike] = performanceFor(el, i),
    object = prop(item);
  const noir = i < 6 || i >= 52,
    council = (i >= 6 && i <= 10) || (i >= 16 && i <= 21),
    evil = i === 15 || (i >= 46 && i < 52);
  const hue = noir
    ? 7
    : council
      ? 37
      : evil
        ? 346
        : [174, 192, 201, 221, 159, 186][i % 6];
  const color = (l: number, s = 54, a = 1) =>
    "hsla(" + hue + "," + s + "%," + l + "%," + a + ")";
  const ink = "#090b14",
    shade = color(15, 28),
    silk = color(24, 37),
    shine = color(76, 86),
    gold = "#ffdf98",
    pale = "#fff4cc",
    skin = "#a86750";
  const circle = (x: number, y: number, r: number, col: string, ry = r) => {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, r, ry, 0, 0, tau);
    c.fill();
  };
  function line(points: P[], col: string, w = 1) {
    c.beginPath();
    points.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function path(d: string, fill: string, stroke = "", w = 1) {
    let p = pathCache.get(d);
    if (!p) {
      p = new Path2D(d);
      pathCache.set(d, p);
    }
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = w;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  function glow(x: number, y: number, r: number, l = 74) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color(l, 100, 0.88));
    g.addColorStop(1, color(l, 90, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function ring(x: number, y: number, r: number, col: string, w = 1) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function local(x: number, y: number, a: number, fn: () => void) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    fn();
    c.restore();
  }
  const heads: Record<string, string> = {
    hat: "M-31 -6L-19 -9 -15 -25 6 -21 14 -24 19 -8 34 -4 9 -3Z",
    cap: "M-20 1Q-28 -29 9 -19L27 -6 13 -4 -6 -5 -12 7Z",
    beret: "M-21 -1Q-31 -8 -21 -16Q12 -34 17 -8L-10 -4 -18 6Z",
    crop: "M-14 16Q-24 -10 -10 -19Q6 -27 20 -15L14 -9 -3 -12 -9 3Z",
    bald: "M-12 1L-14 -7 -12 11 1 24 11 18 14 10 5 13Z",
    wave: "M-23 45Q-37 33 -23 10Q-27 -25 0 -24Q16 -23 17 -6L7 -15Q2 -2 -5 -3Q-7 21 -23 45Z",
    bun: "M-14 14Q-21 1 -18 -11Q-9 -29 12 -17L17 -8 6 -13 -10 1Z",
    mask: "M-18 17Q-28 -26 6 -22L16 -9 -2 -13 -6 -3 17 -5 14 4 3 2 -7 5Z",
    hood: "M-26 31L-21 -13Q-7 -26 6 -26L20 -8 2 -9 -5 6 6 23Z",
    helm: "M-20 18L-21 -9Q-14 -29 8 -20L19 -7 10 -5 14 12 4 16 1 0 -10 1 -8 15Z",
    veil: "M-27 53L-21 -10Q0 -37 18 -10L0 -7 -5 1 15 2 4 29Z",
    beak: "M-27 26L-19 -13Q-1 -29 17 -11L14 -4 39 15 7 11 0 18Z",
    wolf: "M-23 24L-16 0 -23 -29 -5 -16 11 -23 12 -6 28 3 22 12 5 14 -3 26Z",
    horn: "M-17 16L-23 -4Q-35 -13 -30 -35L-11 -17 4 -19 25 -34 17 -10 13 8 4 23 -4 17Z",
    crown:
      "M-23 29L-20 -17 -16 -33 -6 -21 2 -38 8 -22 18 -30 15 -10 1 -14 -9 -3Z",
  };
  function head(x: number, y: number, a: number, t: number) {
    local(x, y, a, () => {
      if (hat === "bun") circle(-17, -12, 11, ink);
      if (["wave", "veil", "hood", "crown"].includes(hat))
        local(-10, 1, 0.3 + 0.12 * sin(t * 4), () =>
          path("M0 0Q-5 25 -26 55L-16 42 -27 66Q6 48 10 0Z", ink),
        );
      path(
        "M-16 3Q-19 -19 1 -19Q14 -17 14 -4L19 3 15 5 12 15 4 17 -10 12Z",
        evil ? shade : skin,
        shine,
        0.85,
      );
      path("M-15 -4L9 -10 1 7 9 15 -3 17 -14 10Z", ink);
      path(
        heads[hat],
        hat === "crown" ? color(27, 65) : ink,
        hat === "crown" ? gold : color(37),
        1,
      );
      if (hat === "hat")
        line(
          [
            [-18, -9],
            [15, -8],
          ],
          silk,
          3,
        );
      if ([3, 5, 7, 11, 17, 26, 39].includes(i)) ring(9, -1, 5, gold, 1.3);
      line(
        [
          [5, -2],
          [12, -3],
        ],
        evil ? shine : pale,
        evil ? 2 : 1.3,
      );
      if (evil) glow(10, -2, 7);
      if (i === 0) {
        line(
          [
            [14, 9],
            [30, 12],
          ],
          "#ba8869",
          3,
        );
        circle(30, 12, 2, shine);
        for (let n = 0; n < 12; n++) {
          const q = (t * 0.44 + n / 12) % 1;
          circle(
            30 + 5 * sin(q * 7),
            12 - q * 48,
            1 + 6 * q,
            "rgba(250,220,203," + 0.18 * (1 - q) + ")",
          );
        }
      }
    });
  }
  function segment(a: P, b: P, w: number, v: number, cloth: string) {
    local(...a, Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
      const l = hypot(b[0] - a[0], b[1] - a[1]);
      c.fillStyle = cloth;
      c.beginPath();
      c.moveTo(-2, -w);
      c.lineTo(l, -v);
      c.lineTo(l, v);
      c.lineTo(-2, w);
      c.fill();
      line(
        [
          [0, -w],
          [l * 0.67, -v - 1],
          [l, -v],
        ],
        color(46, 45),
        1.1,
      );
      line(
        [
          [3, w * 0.55],
          [l * 0.8, v * 0.35],
        ],
        "#0005",
        w * 0.52,
      );
      line(
        [
          [l - 7, -v],
          [l - 7, v],
        ],
        color(46),
        1.6,
      );
    });
  }
  function joint(a: P, b: P, l: number, side: number): P {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      d = hypot(x, y) || 1,
      k = (side * Math.sqrt(Math.max(0, l * l - (d * d) / 4))) / d;
    return [a[0] + x / 2 - y * k, a[1] + y / 2 + x * k];
  }
  function leg(a: P, b: P, back: boolean) {
    const knee = joint(a, b, 54, -1);
    segment(a, knee, 14, 10, back ? ink : shade);
    circle(...knee, 10, ink);
    segment(knee, b, 11, 7, ink);
    local(...b, 0, () =>
      path("M-8 -8L7 -7 12 -1 22 3 23 8 -9 8Z", ink, color(37)),
    );
  }
  function arm(a: P, b: P, back: boolean) {
    const elbow = joint(a, b, 40, back && b[0] < a[0] ? -1 : 1);
    circle(...a, 12, shade);
    segment(a, elbow, 12, 9, back ? ink : shade);
    circle(...elbow, 9, ink);
    segment(elbow, b, 10, 7, back ? ink : i === 2 ? "#baaaa2" : silk);
    circle(...b, 7, ink);
    circle(b[0] + 2, b[1] - 2, 4.5, evil ? shade : skin);
  }
  function scenery(t: number) {
    const g = c.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, ink);
    g.addColorStop(0.58, color(42, 54));
    g.addColorStop(0.87, color(18));
    g.addColorStop(1, ink);
    c.fillStyle = g;
    c.fillRect(0, 0, 360, 360);
    glow(208, 141, 175, 65);
    circle(214, 126, 69, color(88, 80, 0.79));
    ring(214, 126, 75, color(90, 80, 0.5));
    if (council) {
      for (let j = 0; j < 6; j++) {
        const x = j * 74 - 9;
        line(
          [
            [x, 0],
            [x, 282],
          ],
          color(13, 40, 0.65),
          13,
        );
        line(
          [
            [x + 7, 0],
            [x + 7, 280],
          ],
          gold,
          0.8,
        );
      }

      line(
        [
          [0, 62],
          [360, 62],
        ],
        ink,
        8,
      );
    } else {
      for (let j = 0; j < 17; j++) {
        const x = j * 24 - 12,
          y = 235 + sin(j * 3.7) * 25 - (j === 12 ? 65 : 0);
        c.fillStyle = color(17, 30, 0.82);
        c.fillRect(x, y, 27, 120);
        if (!noir) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 13, y - (j === 12 ? 74 : 31));
          c.lineTo(x + 27, y);
          c.fill();
        } else
          line(
            [
              [x + 6, y],
              [x + 6, y - 23],
            ],
            shade,
            2,
          );
        for (let k = 0; k < 4; k++) {
          c.fillStyle = color(81, 85, 0.52);
          c.fillRect(
            x + 6 + (k % 2) * 10,
            y + 8 + Math.floor(k / 2) * 15,
            3,
            7,
          );
        }
      }
    }
    for (let j = 0; j < 48; j++) {
      const x = ((j * 113 + 470 + t * (noir ? -18 : 7)) % 400) - 20,
        y = (j * 47 + 1800 + t * (noir ? 129 : -19)) % 360;
      if (noir)
        line(
          [
            [x, y],
            [x - 3, y + 15],
          ],
          "#fbece544",
          0.8,
        );
      else circle(x, y, 1 + (j % 4) * 0.3, color(95, 80, 0.43));
    }
    c.fillStyle = ink;
    c.fillRect(0, 313, 360, 47);
    for (let j = 0; j < 35; j++)
      line(
        [
          [(j * 61) % 360, 315 + (j % 12) * 3],
          [((j * 61) % 360) + 24, 315 + (j % 12) * 3],
        ],
        color(49, 60, 0.32),
      );
    circle(161, 317, 102, "#0009", 7);
  }

  function power(
    hand: P,
    other: P,
    q: number,
    t: number,
    burst: number,
    wind: number,
  ) {
    const [x, y] = hand;
    const toolAngle = ["hammer", "gavel", "stone"].includes(item)
      ? -0.75 + 2.18 * q
      : item === "key" || item === "sand" || item === "gear"
        ? q * PI
        : item === "flask"
          ? q * 1.25
          : item === "ink" || item === "quill"
            ? 0.38 * sin(15 * t)
            : 0;
    const origin = item === "violin" ? other : hand;
    if (item === "cane") {
      line([hand, [x + 7, 313]], ink, 5);
      line([hand, [x + 7, 313]], gold, 1.5);
    }
    if (item === "rifle") {
      line(
        [
          [x - 15, y],
          [x + 90, y],
        ],
        ink,
        5,
      );
      line(
        [
          [x + 75, y - 3],
          [x + 92, y - 3],
        ],
        gold,
        2,
      );
    }
    if (item === "hammer" || item === "stone") {
      local(253, 202, 0, () => {
        path("M-30 0H43L21 10H13V21L25 29H-22L-11 20V10L-30 4Z", ink, shine);
        line(
          [
            [-19, -2],
            [18, -2],
          ],
          gold,
          3,
        );
      });
    }
    if (item === "gavel") {
      line(
        [
          [210, 206],
          [291, 206],
        ],
        ink,
        12,
      );
      line(
        [
          [210, 200],
          [291, 200],
        ],
        gold,
        2,
      );
    }
    if (item === "wing") {
      local(...other, 0, () => {
        c.scale(-1, 1);
        c.fillStyle = ink;
        c.fill(object);
        c.strokeStyle = pale;
        c.stroke(object);
      });
    }
    if (item === "coin" && q > 0.01) {
      for (let j = 0; j < 2; j++) {
        const h = (t * 0.9 + j * 0.5) % 1;
        circle(x + 14 + j * 15, y + 25 - h * 75, 7 * q, gold, 7 * q);
        ring(x + 14 + j * 15, y + 25 - h * 75, 4 * q, ink);
      }
    }
    if (item === "moon" || item === "star") {
      for (let j = 0; j < 7; j++) {
        const a = (j * tau) / 7 + t * 0.4;
        circle(214 + cos(a) * 83, 126 + sin(a) * 83, 2.4 * q, pale);
      }
    }
    if (item === "leaf" || item === "thorn") {
      for (let j = 0; j < 5; j++) {
        local(220 + 21 * j, 313, 0.2 * sin(j + t), () => {
          const h = (70 + j * 11) * q;
          line(
            [
              [0, 0],
              [0, -h],
            ],
            shine,
            2,
          );
          for (let n = 1; n < 4; n++) {
            local(0, (-h * n) / 4, n % 2 ? -0.96 : 0.4, () => {
              c.scale(q * 0.65, q * 0.65);
              c.strokeStyle = pale;
              c.stroke(object);
            });
          }
        });
      }
    }

    if (item === "bow") {
      const pull = mix(x - 15, other[0], 1 - fade((t - 2.27) * 7));
      line(
        [
          [x - 13, y - 43],
          [pull, y],
          [x - 13, y + 43],
        ],
        pale,
        1,
      );
      if (t < 2.31)
        line(
          [
            [pull, y],
            [x + 19, y],
          ],
          gold,
          2,
        );
    }
    if (item === "violin")
      line(
        [
          [x - 17, y + 14],
          [x + 48, y - 40],
        ],
        pale,
        2,
      );
    if (item === "weave" || item === "thread")
      for (let j = 0; j < 4; j++)
        line(
          [hand, [(x + other[0]) / 2, y + sin(t * 3 + j) * 24], other],
          gold,
          0.9,
        );
    if (item === "bell") {
      line(
        [
          [x, y],
          [178, 52],
        ],
        gold,
        1.8,
      );
      local(178, 52, 0.3 * sin(6 * t) * q, () =>
        path("M-28 0Q-16 -5 -18 -23Q0 -49 18 -23Q16 -5 28 0Z", silk, gold, 2),
      );
    }
    local(...origin, toolAngle, () => {
      c.lineWidth = 1.8;
      c.strokeStyle = pale;
      c.fillStyle = item === "fire" ? gold : item === "ice" ? "#d4ffff" : ink;
      c.shadowColor = shine;
      c.shadowBlur = 8 * q;
      if (!["bow", "bird", "cane"].includes(item)) c.fill(object);
      if (item === "bow") c.lineWidth = 3.1;
      if (item !== "bird") c.stroke(object);
    });
    if (item === "lamp") glow(x, y + 21, 13 + 25 * q);
    if (item === "bird") {
      local(x + q * 58, y - q * 54, sin(t * 12) * 0.28, () => {
        c.fillStyle = ink;
        c.fill(object);
      });
    }
    if (item === "scope" || item === "lens" || item === "mirror") {
      c.fillStyle = "#ffefb533";
      c.beginPath();
      c.moveTo(x + 14, y - 10);
      c.lineTo(360, y - 85 + sin(t * 3) * 31);
      c.lineTo(360, y + 60 + sin(t * 3) * 31);
      c.fill();
    }
    if (item === "bolt")
      line(
        [hand, [x + 41, y - 58], [x + 22, y - 55], [x + 55, 0]],
        pale,
        q * 3 + 0.4,
      );
    if (item === "pulse" || item === "heal")
      line(
        [
          [x - 60, y + 8],
          [x - 22, y + 8],
          [x - 16, y - 7],
          [x - 9, y + 19],
          [x - 3, y],
          [x + 3, y + 8],
          [x + 57, y + 8],
        ],
        shine,
        2,
      );
    if (
      item === "fire" ||
      item === "plague" ||
      item === "silence" ||
      item === "eclipse"
    )
      for (let k = 0; k < 15; k++) {
        const a = (k / 15 + t * 0.83) % 1;
        circle(
          x + sin(a * 9 + k) * a * 23,
          y - a * 66,
          3 + a * 8,
          color(71, 86, 0.28 * (1 - a)),
        );
      }
    if (burst <= 0) return;
    c.save();
    c.globalAlpha = burst;
    const impact = ["hammer", "gavel", "stone"].includes(item);
    const bx = x + (impact ? 35 : item === "rifle" ? 90 : 0),
      by = y + (impact ? -4 : 0);
    glow(bx, by, 31);
    if (item === "bow") {
      const dx = x + 12 + 130 * fade((t - 2.27) * 3);
      line(
        [
          [dx - 67, y],
          [dx, y],
        ],
        gold,
        2,
      );
      line(
        [
          [dx - 8, y - 5],
          [dx, y],
          [dx - 8, y + 5],
        ],
        pale,
        2,
      );
    }
    if (item === "rifle")
      line(
        [
          [bx, by],
          [360, by - 2],
        ],
        pale,
        2.1,
      );
    if (
      [
        "shield",
        "ash",
        "thorn",
        "ice",
        "sun",
        "glass",
        "wing",
        "beads",
      ].includes(item)
    ) {
      ring(166, 201, 101 + wind * 12, shine, 2);
      ring(166, 201, 96 + wind * 12, pale);
    }
    for (let j = 0; j < 24; j++) {
      const a = (tau * j) / 24 + i * 0.8,
        r = wind * (43 + (j % 7) * 10);
      const xx = bx + cos(a) * r,
        yy = by + sin(a) * r + wind * wind * (impact ? 45 : -24);
      line(
        [
          [xx, yy],
          [xx + cos(a) * 6, yy + sin(a) * 6],
        ],
        j % 3 ? shine : pale,
        1.5,
      );
    }
    if (["echo", "bell", "coin", "gear", "star", "moon"].includes(item))
      for (let j = 0; j < 3; j++) ring(x, y, wind * (62 + j * 32), gold);
    c.restore();
  }
  const idle: Pose = [21, 68, -19, 66, 0, 1];
  function frame(t: number) {
    const blend = fade((t - 0.35) / 0.97),
      release = fade(
        (t - 1.42) /
          (["hammer", "gavel", "stone", "bolt"].includes(item) ? 0.53 : 0.84),
      ),
      rest = fade((t - 3.36) / 1.07);
    const action = release * (1 - rest),
      plant = fade((t - 0.48) / 0.7),
      lift = fade((t - 3.62) / 0.7);
    const [ax, ay, bx, by, lean, drop] = idle.map((v, k) =>
      mix(mix(mix(v, ready[k], blend), strike[k], release), v, rest),
    );
    const fire = ["hammer", "stone", "gavel", "bolt"].includes(item)
      ? 1.94
      : 2.28;
    const wind = fade((t - fire) / 1.1),
      burst = fade((t - fire + 0.08) * 10) * (1 - wind);
    const sway = sin((t * tau) / 4.6),
      shift = plant - lift;
    const hip: P = [153 + shift * 12 + lean * 0.34, 202 + drop + 2 * sway];
    const angle = (lean * PI) / 180,
      shoulder: P = [hip[0] + sin(angle) * 69, hip[1] - cos(angle) * 69];
    const [u, v] = shoulder;
    const wiggle =
      action *
      sin(t * 12) *
      (item === "violin" ? 13 : ["quill", "ink", "map"].includes(item) ? 5 : 1);
    const front: P = [
        u + ax + wiggle,
        v + ay - wiggle - (item === "rifle" ? burst * 6 : 0),
      ],
      back: P = [u + bx, v + by];
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.lineCap = "round";
    c.lineJoin = "round";
    scenery(t);
    c.save();
    const scale = 1 + action * 0.044;
    c.translate(180, 185);
    c.scale(scale, scale);
    c.translate(-180, -185);
    if (item === "plague" || item === "silence")
      c.globalAlpha = 1 - action * 0.37;
    const cloth = i === 2 ? "#e4d7c6" : hat === "veil" ? "#8b2037" : shade;
    if (!noir || i === 0 || i === 3)
      local(u, v, angle, () => {
        const end = -64 - 14 * action - 7 * sin(4 * t);
        c.fillStyle = ink;
        c.beginPath();
        c.moveTo(-20, -6);
        c.quadraticCurveTo(-31, 88, end, 147 - drop * 0.72);
        c.lineTo(1, 133 - drop * 0.6);
        c.lineTo(10, 27);
        c.fill();
        line(
          [
            [-19, 7],
            [end + 17, 111 - drop * 0.6],
            [end, 147 - drop * 0.72],
          ],
          silk,
          2,
        );
      });
    leg([hip[0] - 10, hip[1]], [128 - shift * 6, 306], true);
    leg(
      [hip[0] + 8, hip[1]],
      [175 + shift * (19 + (i % 5) * 3), 306 - 14 * sin(PI * shift)],
      false,
    );
    arm([u - 12, v + 3], back, true);
    local(u, v, angle, () => {
      path("M-17 42L-31 114L-4 101L2 75L18 103L28 96L14 44Z", ink, silk);
      path("M-10 -25H10V10H-10Z", ink);
      path(
        "M-24 0L-10 -10L13 -10L26 1L16 43L20 72L-19 72L-15 38Z",
        cloth,
        color(48),
        1.3,
      );
      path("M-22 4L-3 17L-8 66L-18 65L-14 40Z", "#06061199");
      if (council || noir) {
        path("M-9 -9L10 34L14 -9Z", "#ffeed0");
        path("M2 -4L9 -4L8 4L13 30L8 41L4 7Z", i === 2 ? ink : color(40));
        path("M-14 -7L-3 16L-10 15L10 40L-4 3Z", silk);
      } else {
        path("M-22 -8L14 19L23 6L20 -6L9 4Z", silk, shine);
        line(
          [
            [-17, 43],
            [17, 14],
          ],
          ink,
          8,
        );
        line(
          [
            [-17, 41],
            [17, 12],
          ],
          gold,
          1,
        );
        circle(9, 12, 5, gold);
        circle(9, 12, 3, shine);
      }
      line(
        [
          [-16, 58],
          [17, 58],
        ],
        ink,
        9,
      );
      line(
        [
          [-16, 55],
          [17, 55],
        ],
        gold,
        1,
      );
      path("M-1 54H8V62H-1Z", ink, gold);
    });
    head(
      u + sin(angle) * 27,
      v - 27,
      angle * 0.6 + action * (ay < 0 ? -0.24 : 0.12),
      t,
    );
    arm([u + 9, v + 4], front, false);
    power(front, back, action, t, burst, wind);
    c.restore();
    const vignette = c.createRadialGradient(180, 180, 118, 180, 180, 252);
    vignette.addColorStop(0, "#0000");
    vignette.addColorStop(1, "#000b");
    c.fillStyle = vignette;
    c.fillRect(0, 0, 360, 360);
  }
  let elapsed = 0;
  let id = 0,
    start = 0,
    last = -100;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  function run(now: number) {
    if (!start) start = now;
    if (now - last >= 32) {
      elapsed = (elapsed + Math.min(105, now - last) * rate) % 4600;
      frame(elapsed / 1000);
      el.dataset.frame = String(Math.round(elapsed));
      last = now;
    }
    id = requestAnimationFrame(run);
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
    cancelAnimationFrame(id);
    if (document.hidden || !el.getClientRects().length) return;
    if (controlled && rate === 0) {
      frame(elapsed / 1000);
      el.dataset.frame = String(elapsed);
    } else if (!controlled && media.matches) frame(2.42);
    else {
      id = requestAnimationFrame(run);
    }
  }
  const observer = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) sync();
    else cancelAnimationFrame(id);
  });
  observer.observe(el);
  media.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    el.removeEventListener("screening", control);
    observer.disconnect();
    cancelAnimationFrame(id);
    media.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}
export function Stage({ i, cue }: { i: number; cue?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    try {
      const close = theater(el, i);
      if (close) return close;
    } catch {}
    el.dataset.render = "2d";
    return play(el, i);
  }, [i, cue]);
  return (
    <span className="act">
      <canvas
        ref={ref}
        width={720}
        height={720}
        data-actor={i}
        data-cue={cue}
        aria-hidden="true"
      />
      <span className="caption">
        {cue === undefined ? moves[i][0] : cues[cue][1]}
      </span>
    </span>
  );
}
