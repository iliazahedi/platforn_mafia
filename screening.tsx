import { Studio, plate } from "./don";
import { useEffect, useRef, useState } from "react";
import { Portrait } from "./cinema";
import { moves } from "./motions";
import { cues } from "./perform";
import { tb, help } from "./brewing";
import { parties } from "./parliament";
import { f } from "./fa";
const clips = [
  ...cues.slice(0, 24).map(([i, title], k) => ({
    title,
    i,
    name: k < 22 ? tb[k] : parties[k - 22],
    group: k < 22 ? 1 : 2,
    cue: k,
  })),
  ...moves.map(([title], i) => ({
    title,
    i,
    name: title,
    group: 3,
    cue: undefined,
  })),
  { title: cues[24][1], i: cues[24][0], name: parties[2], group: 2, cue: 24 },
];
const norm = (s: string) =>
  s.replace(/[\s‌]/g, "").replaceAll("ي", "ی").replaceAll("ك", "ک");
export function Screening() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, show] = useState(false);
  return (
    <>
      <button
        className="screenLaunch"
        onClick={() => {
          show(true);
          dialog.current!.showModal();
        }}
      >
        ▶ سینمای نقش‌ها · {f(clips.length)} اجرا
      </button>
      <dialog className="screenRoom" ref={dialog} onClose={() => show(false)}>
        {open && <Player close={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}
function Player({ close }: { close: () => void }) {
  const [search, q] = useState(""),
    [group, g] = useState(0),
    [choice, pick] = useState(0),
    [rate, speed] = useState(() =>
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1,
    );
  const [stars, save] = useState<number[]>(() => {
    try {
      const a = JSON.parse(localStorage.getItem("cinema.likes") || "[]");
      return Array.isArray(a) ? a : [];
    } catch {
      return [];
    }
  });
  const list = clips
    .map((_, i) => i)
    .filter(
      (i) =>
        (!group ||
          (group === 4 ? stars.includes(i) : clips[i].group === group)) &&
        norm(clips[i].name + clips[i].title).includes(norm(search)),
    );
  const id = list.includes(choice) ? choice : list[0],
    clip = clips[id];
  const [mode, view] = useState(2),
    film = clip ? (clip.cue === undefined ? clip.i : clip.cue + 59) : 0;
  const root = useRef<HTMLDivElement>(null),
    range = useRef<HTMLInputElement>(null);
  const command = (r: number, at?: number) =>
    root.current
      ?.querySelector("canvas")
      ?.dispatchEvent(new CustomEvent("screening", { detail: { r, at } }));
  useEffect(() => {
    command(rate, rate ? 0 : 2420);
    const h = setInterval(() => {
      const v = root.current?.querySelector("canvas")?.dataset.frame;
      if (range.current && v) range.current.value = v;
    }, 90);
    return () => clearInterval(h);
  }, [id, mode]);
  function set(r: number, at?: number) {
    speed(r);
    command(r, at);
  }
  return (
    <>
      <div className="row">
        <strong>سینمای نقش‌ها</strong>
        <button onClick={close}>بستن ×</button>
      </div>
      <div className="screenFilter">
        <input
          type="search"
          placeholder="جست‌وجوی نقش یا حرکت"
          value={search}
          onChange={(e) => q(e.target.value)}
        />
        <select
          aria-label="مجموعه"
          value={group}
          onChange={(e) => g(+e.target.value)}
        >
          {[
            "همه",
            "Trouble Brewing",
            "Secret Hitler",
            "آرشیو",
            "★ محبوب‌ها",
          ].map((t, j) => (
            <option key={j} value={j}>
              {t}
            </option>
          ))}
        </select>
      </div>
      {clip ? (
        <>
          <div className="row">
            <b>{clip.name}</b>
            <button
              aria-label="محبوب"
              aria-pressed={stars.includes(id)}
              onClick={() => {
                const s = stars.includes(id)
                  ? stars.filter((n) => n !== id)
                  : [...stars, id];
                save(s);
                try {
                  localStorage.setItem("cinema.likes", JSON.stringify(s));
                } catch {}
              }}
            >
              {stars.includes(id) ? "★" : "☆"}
            </button>
          </div>
          <div className="row tabs">
            {["پرتره", "نمای سه‌بعدی", "اجرای قدرت"].map((t, k) => (
              <button key={k} aria-pressed={mode === k} onClick={() => view(k)}>
                {t}
              </button>
            ))}
          </div>
          {mode === 0 ? (
            <span
              role="img"
              aria-label={clip.name}
              className={plate(film).className + " stillFrame"}
              style={plate(film).style}
            />
          ) : mode === 1 ? (
            <Studio key={film} film={film} />
          ) : (
            <>
              <div ref={root}>
                <Portrait key={id} i={clip.i} cue={clip.cue} />
              </div>
              <input
                dir="ltr"
                type="range"
                min="0"
                max="4599"
                defaultValue="0"
                aria-label="زمان اجرا"
                onInput={(e) => set(0, +e.currentTarget.value)}
              />
              <div className="row">
                <button onClick={() => set(rate ? 0 : 1)}>
                  {rate ? "مکث" : "پخش"}
                </button>
                <button onClick={() => set(0.35)} aria-pressed={rate === 0.35}>
                  آهسته
                </button>
                <button onClick={() => set(1, 0)}>از ابتدا</button>
                <button
                  onClick={() =>
                    pick(list[(list.indexOf(id) + 1) % list.length])
                  }
                >
                  بعدی
                </button>
              </div>
            </>
          )}
          {clip.group === 1 && <p>{help[id]}</p>}
          <select
            aria-label="انتخاب اجرا"
            value={id}
            onChange={(e) => pick(+e.target.value)}
          >
            {list.map((i) => (
              <option key={i} value={i}>
                {f(i + 1)} · {clips[i].name}
              </option>
            ))}
          </select>
        </>
      ) : (
        <p>اجرایی پیدا نشد. فیلتر یا عبارت جست‌وجو را تغییر دهید.</p>
      )}
    </>
  );
}
