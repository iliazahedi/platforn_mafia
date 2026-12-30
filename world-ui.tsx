import { useState } from "react";
import { worlds, targets, resolve, finishFog } from "./world";
import type { State } from "./vault";
import { f } from "./fa";
import { Portrait } from "./cinema";
export function WorldGallery({ g }: { g: number }) {
  const [j, set] = useState(0),
    roles = worlds[g - 1].roles,
    r = roles[j];
  return (
    <details className="gallery ensemble">
      <summary>
        گالری {worlds[g - 1].scriptName} • {f(roles.length)} نقش
      </summary>
      <Portrait i={+r.artKey.slice(3)} />
      <h3>{r.name}</h3>
      <p>{r.description}</p>
      <div className="choices">
        {roles.map((a, i) => (
          <button
            key={i}
            className={j === i ? "on" : ""}
            onClick={() => set(i)}
          >
            {a.name}
          </button>
        ))}
      </div>
    </details>
  );
}
export function Fog({
  x,
  change,
  busy,
}: {
  x: State;
  change: (a: Partial<State>, b: string) => unknown;
  busy: boolean;
}) {
  const [m, set] = useState<number[]>([]),
    [counts, vote] = useState<number[]>([]);
  const live = x.p.flatMap((p, i) => (p.dead ? [] : [i])),
    dark = live.filter((i) => x.p[i].r >= 24),
    [lead, chooseLead] = useState(dark[0]);
  const name = (i: number) =>
    x.p[i].name + " • " + x.data!.roles[x.p[i].r].name;
  if (x.phase === "day") {
    const total = counts.reduce((a, b) => a + b, 0),
      removed = live.filter((i) => counts[i] > live.length / 2);
    return (
      <>
        <h3>رأی علنی • حد نصاب {f(Math.floor(live.length / 2) + 1)}</h3>
        <p>
          هر نفر یک رأی، بدون رأی به خود. باقی‌مانده {f(live.length - total)}
        </p>
        {live.map((i) => (
          <div key={i} className="row">
            <span>{name(i)}</span>
            <select
              style={{ width: 85 }}
              value={counts[i] ?? 0}
              onChange={(e) => {
                const a = counts.slice();
                a[i] = +e.target.value;
                vote(a);
              }}
            >
              {live.map((_, j) => (
                <option value={j} key={j}>
                  {f(j)}
                </option>
              ))}
            </select>
          </div>
        ))}
        <button
          className="primary"
          disabled={busy || total > live.length}
          onClick={() => change(finishFog(x, removed), "شمارش روز")}
        >
          ثبت روز • {removed.length === 1 ? x.p[removed[0]].name : "بدون حذف"}
        </button>
      </>
    );
  }
  const result = m[lead] >= 0 ? resolve(x, m) : null;
  return (
    <>
      <h3>شورای سایه‌ها</h3>
      <label>
        مجری حمله
        <select
          value={lead}
          onChange={(e) => {
            const a = m.slice();
            a[lead] = -1;
            set(a);
            chooseLead(+e.target.value);
          }}
        >
          {dark.map((i) => (
            <option key={i} value={i}>
              {name(i)}
            </option>
          ))}
        </select>
      </label>
      {[lead, ...live.filter((i) => !dark.includes(i))].map((i) => {
        const ids = targets(x, i);
        return (
          <div className="move" key={i}>
            <strong>{i === lead ? "حملهٔ مشترک" : name(i)}</strong>
            <p>{x.data!.roles[x.p[i].r].description}</p>
            {ids.length > 0 && (
              <select
                value={m[i] ?? -1}
                onChange={(e) => {
                  const a = m.slice();
                  a[i] = +e.target.value;
                  set(a);
                }}
              >
                <option value={-1}>
                  {i === lead ? "هدف را انتخاب کنید" : "انصراف"}
                </option>
                {ids.map((j) => (
                  <option key={j} value={j}>
                    {x.p[j].name}
                  </option>
                ))}
              </select>
            )}
          </div>
        );
      })}
      {result && (
        <div className="move">
          <h3>پاسخ خصوصی داستان‌گو</h3>
          {result.answers.map((a) => (
            <p key={a}>{a}</p>
          ))}
        </div>
      )}
      <button
        className="primary"
        disabled={!result || busy}
        onClick={() => result && change(finishFog(x, result.dead), "سپیده")}
      >
        ثبت سپیده
      </button>
    </>
  );
}
