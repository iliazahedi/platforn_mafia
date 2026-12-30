import { Stage } from "./stage";
import {
  Crown,
  Coins,
  Handshake,
  Map,
  VenetianMask,
  Skull,
  FlaskConical,
  ScanFace,
  Eye,
  Flame,
  Gem,
  Snowflake,
  HeartPulse,
  BrickWall,
  Shield,
  Leaf,
  Feather,
  Sun,
  Bird,
  Music,
  Anchor,
  Crosshair,
  Flower,
  BookOpen,
  CloudMoon,
  Pen,
  Moon,
  Hammer,
  Zap,
  Hourglass,
  PawPrint,
  Cherry,
  Biohazard,
  Swords,
  Ghost,
  Eclipse,
} from "lucide-react";
import { useState } from "react";
import { roles, hints } from "./engine";
import { validate } from "./pack";
import { games } from "./fa";
import "./cinema.css";
const people = [
  ["داور", "عضو شورا هستی. بحث دور اول را هدایت کن و جاسوس را پیدا کن."],
  ["دبیر", "عضو شورا هستی. آرا را یادداشت کن و تناقض‌ها را نشان بده."],
  ["پیک", "عضو شورا هستی. پیش از هر رأی از یک نفر توضیح بخواه."],
  ["کلیددار", "عضو شورا هستی. در دور دوم مظنون را پیشنهاد بده."],
  ["جاسوس", "تا پایان دو دور هویتت را پنهان کن. سعی کن یک عضو شورا متهم شود."],
  [
    "ساعت‌ساز",
    "هر شب دو نفر را نشان بده. داستان‌گو می‌گوید آیا سایه بین آن‌هاست.",
  ],
  ["فانوس‌دار", "هر شب یک نفر دیگر را از خاموشی حفظ کن."],
  ["ناقوس‌بان", "یک بار پیش از رأی روز، یک دقیقه به گفت‌وگو اضافه کن."],
  ["ستاره‌شناس", "شب اول داستان‌گو یک هم‌تیمی را به تو نشان می‌دهد."],
  [
    "سایهٔ مه",
    "هر شب به یک نفر اشاره کن. اگر محافظت نشود روز بعد حق صحبت ندارد. از دو رأی‌گیری جان سالم ببر.",
  ],
];
const keys = [
  "judge",
  "scribe",
  "letter",
  "key",
  "spy",
  "clock",
  "lamp",
  "bell",
  "star",
  "mist",
];
export const scripts = [0, 1].map((t) => {
  const list = keys.slice(t * 5, t * 5 + 5);
  return validate({
    schemaVersion: 1,
    gameId: t ? "clocktower" : "council",
    scriptId: list[0],
    packId: list[0],
    scriptName: t ? "دو شب تا سپیده" : "مهر شکسته",
    minPlayers: 5,
    maxPlayers: 5,
    setupTable: { 5: { cast: 5 } },
    roles: list.map((id, i) => ({
      id,
      category: "cast",
      artKey: id,
      name: people[t * 5 + i][0],
      description: people[t * 5 + i][1],
    })),
    firstNightOrder: t ? ["star", "clock", "lamp", "mist"] : [],
    otherNightOrder: t ? ["clock", "lamp", "mist"] : [],
    statuses: ["خاموش", "محافظت"],
    exceptions: t
      ? "هر شب طبق ترتیب نقش‌ها اقدام کنید. صبح خاموشی را اعلام کنید. هر روز با رأی علنی حداقل سه نفر یک مظنون را معرفی کنید. اگر سایه باشد شهر برنده است. پس از دو روز در غیر این صورت سایه می‌برد. کسی حذف نمی‌شود."
      : "داور در دور اول و کلیددار در دور دوم یک مظنون معرفی کنند. سه رأی موافق یعنی پایان و افشای نقش‌ها. اگر مظنون جاسوس باشد شورا می‌برد، وگرنه جاسوس. اگر تا پایان دور دوم کسی انتخاب نشد جاسوس برنده است.",
  });
});
export function art(g: number, r: number, key?: string) {
  if (key && /^pic[0-9]+$/.test(key) && +key.slice(3) < 52)
    return +key.slice(3);
  return !g
    ? r >= 8
      ? r + 44
      : Math.min(r, 5)
    : keys.includes(key ?? "")
      ? 6 + keys.indexOf(key!)
      : 6 + (g - 1) * 5 + (r % 5);
}
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
function Dial({ gear = false }) {
  return (
    <g className="turn">
      <circle r="35" />
      <circle r="28" />
      {seq(gear ? 16 : 12).map((i) => (
        <path
          key={i}
          transform={"rotate(" + (i * 360) / (gear ? 16 : 12) + ")"}
          d={gear ? "M-3 -35v-6h6v6" : "M0 -28v4"}
        />
      ))}
      {gear ? (
        <path d="M-28 0H28M0 -28V28M-20 -20L20 20M20 -20L-20 20" />
      ) : (
        <path d="M0 -20V0L16 8" />
      )}
    </g>
  );
}
function Effect({ i }: { i: number }) {
  switch (i) {
    case 0:
      return (
        <g className="smoke">
          {seq(7).map((j) => (
            <path
              key={j}
              d={"M" + (34 + j * 2) + " 77q-24 -19 0 -35t-7 -50"}
              opacity=".34"
            />
          ))}
        </g>
      );
    case 1:
      return (
        <g className="slash">
          <path d="M-5 89L96 5M37 67L90 18" strokeWidth="1.5" />
        </g>
      );
    case 2:
      return (
        <path
          className="trace"
          strokeWidth="1.2"
          d="M0 78H23l5 -7 5 7h8l6 -23 6 36 6 -19 4 6H100"
        />
      );
    case 3:
      return (
        <g className="search">
          <circle r="23" fill="#ffdfae33" />
          <path d="M16 16L36 36" strokeWidth="3" />
        </g>
      );
    case 4:
      return (
        <g className="aim">
          <circle cx="50" cy="50" r="34" />
          <path d="M0 50h43m14 0h43M50 0v43m0 14v43" />
        </g>
      );
    case 5:
      return (
        <g className="window">
          {seq(8).map((j) => (
            <path
              key={j}
              d={"M-20 " + j * 18 + "l140 -54"}
              strokeWidth="5"
              opacity=".23"
            />
          ))}
        </g>
      );
    case 6:
      return (
        <g transform="translate(50 76)">
          <g className="balance">
            <path d="M-34 -12H34M-25 -12l-9 17h18l-9 -17M25 -12l-9 17h18l-9 -17M0 -16V9" />
            <circle r="2" cy="-12" />
          </g>
        </g>
      );
    case 7:
      return (
        <g className="ink">
          {seq(3).map((j) => (
            <path
              key={j}
              transform={"translate(0 " + j * 6 + ")"}
              d="M12 72q17 -8 19 -3t10 -1t11 0t17 1l14 -3"
            />
          ))}
        </g>
      );
    case 8:
      return (
        <g className="letter">
          <rect width="44" height="28" x="28" y="58" fill="#553312cc" />
          <path d="M28 58l22 16 22 -16" />
          <circle cx="50" cy="74" r="4" fill="maroon" />
        </g>
      );
    case 9:
      return (
        <g transform="translate(74 74)">
          <g className="unlock">
            <circle r="7" />
            <path d="M0 7v24h6v-5h-6m0 -5h4" strokeWidth="2" />
          </g>
        </g>
      );
    case 10:
      return (
        <g className="veil" fill="#080412b0" stroke="none">
          <path d="M0 0h100L0 100Z" />
          <path d="M100 0v100H0Z" />
        </g>
      );
    case 11:
      return (
        <g transform="translate(79 75) scale(.64)">
          <Dial gear />
        </g>
      );
    case 12:
      return (
        <circle
          className="lamp"
          cx="25"
          cy="72"
          r="13"
          fill="#ffda60"
          stroke="none"
        />
      );
    case 13:
      return (
        <g>
          {seq(4).map((j) => (
            <circle
              key={j}
              className="ring"
              style={{ animationDelay: -j + "s" }}
              cx="50"
              cy="78"
              r="12"
            />
          ))}
        </g>
      );
    case 14:
      return (
        <g className="orbit">
          {seq(12).map((j) => (
            <path
              key={j}
              transform={
                "rotate(" +
                j * 30 +
                " 50 50) translate(50 " +
                (8 + (j % 3) * 3) +
                ")"
              }
              d="M0 -3V3M-2 0H2"
            />
          ))}
        </g>
      );
    default:
      return (
        <g className="mist">
          {seq(9).map((j) => (
            <path
              key={j}
              strokeWidth="7"
              opacity=".24"
              d={"M-30 " + (66 + j * 4) + "q40 -22 80 0t90 -5"}
            />
          ))}
        </g>
      );
  }
}
export function Portrait({ i, cue }: { i: number; cue?: number }) {
  const id = cue === undefined ? i : 59 + cue,
    cols = 4,
    rows = 3,
    k = id % 12;
  return (
    <span key={id} className="performance" data-film={id}>
      <Stage i={i} cue={cue} />
      <span className="portrait" aria-hidden="true">
        <span
          className={"face film" + Math.floor(id / 12)}
          style={{
            backgroundSize: cols * 100 + "% " + rows * 100 + "%",
            backgroundPosition:
              ((k % cols) * 100) / (cols - 1) +
              "% " +
              (Math.floor(k / cols) * 100) / (rows - 1) +
              "%",
          }}
        />
      </span>
    </span>
  );
}
function Inset({ i }: { i: number }) {
  if (i >= 52)
    return (
      <span className="portrait" aria-hidden="true">
        <span
          className="face noir"
          style={{
            backgroundPosition:
              (((i - 52) % 4) * 100) / 3 + "% " + (i >= 56 ? 100 : 0) + "%",
          }}
        />
        <svg viewBox="0 0 100 100">
          <Effect i={[13, 7, 3, 12, 1, 2, 4][i - 52]} />
        </svg>
      </span>
    );
  if (i >= 16) {
    const j = i - 16,
      Icon = [
        Crown,
        Coins,
        Handshake,
        Map,
        VenetianMask,
        Skull,
        FlaskConical,
        ScanFace,
        Eye,
        Flame,
        Gem,
        Snowflake,
        HeartPulse,
        BrickWall,
        Shield,
        Leaf,
        Feather,
        Sun,
        Bird,
        Music,
        Anchor,
        Crosshair,
        Flower,
        BookOpen,
        CloudMoon,
        Pen,
        Moon,
        Hammer,
        Zap,
        Hourglass,
        PawPrint,
        Cherry,
        Biohazard,
        Swords,
        Ghost,
        Eclipse,
      ][j];
    return (
      <span key={i} className="portrait" aria-hidden="true">
        <span
          className="face atlas"
          style={{
            backgroundPosition:
              (j % 6) * 20 + "% " + Math.floor(j / 6) * 20 + "%",
          }}
        />
        <svg
          viewBox="0 0 100 100"
          style={{ color: j >= 30 ? "#ff8b79" : "var(--accent)" }}
        >
          <g
            className="rune"
            style={
              {
                "--period": 12 + (j % 9) + "s",
                "--beat": 1.7 + j * 0.07 + "s",
                animationDirection: j % 2 ? "reverse" : "normal",
              } as React.CSSProperties
            }
          >
            {seq((j % 6) + 3).map((k) => (
              <g
                key={k}
                transform={"rotate(" + (k * 360) / ((j % 6) + 3) + " 50 50)"}
              >
                <path
                  stroke="currentColor"
                  d={
                    [
                      "M31 7Q50 0 69 7",
                      "M30 8L50 2L70 8",
                      "M36 5L64 5",
                      "M36 5Q50 15 64 5",
                      "M28 9L46 4L54 9L72 9",
                      "M36 4L50 9L64 4",
                    ][Math.floor(j / 6)]
                  }
                />
                <circle cx="50" cy="5" r={1 + (j % 3) * 0.45} />
              </g>
            ))}
          </g>
          <circle cx="79" cy="79" r="13" fill="#121118e8" />
          <g transform="translate(71 71) scale(.67)">
            <Icon size={24} strokeWidth={1.5} />
          </g>
        </svg>
      </span>
    );
  }
  return (
    <span key={i} className="portrait" aria-hidden="true">
      <span
        className="face"
        style={{
          backgroundPosition:
            ((i % 4) * 100) / 3 + "% " + (Math.floor(i / 4) * 100) / 3 + "%",
        }}
      />
      <svg viewBox="0 0 100 100">
        <Effect i={i} />
      </svg>
    </span>
  );
}
export function Gallery({ g }: { g: number }) {
  const [j, set] = useState(0),
    start = [0, 6, 11][g],
    i = !g && j >= 6 ? j + 46 : start + j;
  return (
    <details className="gallery">
      <summary>گالری شخصیت‌ها و انیمیشن‌ها</summary>
      <Portrait i={i} />
      <h3>{g ? people[i - 6][0] : roles[j >= 6 ? j + 2 : j]}</h3>
      <p>{g ? people[i - 6][1] : hints[j >= 6 ? j + 2 : j]}</p>
      {seq(g ? 5 : 13).map((k) => (
        <button key={k} className={j === k ? "on" : ""} onClick={() => set(k)}>
          {g ? people[start + k - 6][0] : roles[k >= 6 ? k + 2 : k]}
        </button>
      ))}
    </details>
  );
}
export function Scene({
  g,
  mode,
  label,
}: {
  g: number;
  mode: string;
  label?: string;
}) {
  return (
    <span key={mode} className={"scene " + mode} aria-hidden="true">
      <span className="art" />
      <svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice">
        {g === 0 ? (
          <g className="rain">
            {seq(80).map((j) => (
              <path
                key={j}
                d={
                  "M" +
                  ((j * 37) % 120) +
                  " " +
                  (((j * 67) % 150) - 50) +
                  "l-4 12"
                }
              />
            ))}
          </g>
        ) : g === 1 ? (
          <g className="papers">
            {seq(8).map((j) => (
              <g
                key={j}
                transform={
                  "translate(" +
                  j * 31 +
                  " " +
                  ((j * 47) % 95) +
                  ") rotate(-24)"
                }
              >
                <rect width="21" height="14" fill="#c9824155" />
                <path d="M0 0L10 8L21 0" />
              </g>
            ))}
          </g>
        ) : (
          <g transform="translate(54 50)">
            <Dial />
          </g>
        )}
        {mode === "night" && (
          <path
            className="moon"
            fill="ivory"
            d="M145 16a14 14 0 1 0 14 20a17 17 0 0 1 -14 -20"
          />
        )}
        {mode === "day" && (
          <circle className="sun" cx="145" cy="31" r="12" fill="#ffd788" />
        )}
        {mode === "end" && (
          <g>
            {seq(46).map((j) => (
              <path
                className="spark"
                style={{ animationDelay: -j / 12 + "s" }}
                key={j}
                d={"M" + j * 4.4 + " " + ((j * 19) % 100) + "l1 3"}
              />
            ))}
          </g>
        )}
      </svg>
      <strong>{label ?? games[g]}</strong>
    </span>
  );
}
