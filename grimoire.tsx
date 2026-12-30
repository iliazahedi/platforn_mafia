import { useState } from "react";
import { type Brew, block, death, help, tb, faceRole, kind } from "./brewing";
import type { State } from "./vault";
import { f } from "./fa";
export function Book({
  x,
  s,
  commit,
}: {
  x: State;
  s: Brew;
  commit: (patch: Partial<State>, label: string, stay?: boolean) => unknown;
}) {
  const [by, B] = useState(-1),
    [to, T] = useState(-1),
    [votes, V] = useState<number[]>([]),
    [second, S] = useState(-1),
    [alternate, A] = useState(-1);
  const p = structuredClone(x.p),
    d = structuredClone(s),
    night = x.phase === "night",
    all = p.map((_, i) => i),
    live = all.filter((i) => !p[i].dead),
    name = (i: number) => p[i]?.name ?? "—",
    find = (r: number) => live.find((i) => p[i].r === r) ?? -1,
    active = (r: number) => find(r) >= 0 && find(r) !== d.poison;
  const need = Math.ceil(live.length / 2),
    leader = block(d);
  function store(
    msg: string,
    phase: State["phase"] = x.phase,
    winner = "",
    message = "",
  ) {
    d.history.unshift((night ? "شب " : "روز ") + f(x.day) + " • " + msg);
    const swap = phase !== x.phase;
    commit(
      {
        p,
        book: JSON.stringify(d),
        phase: winner ? "end" : phase,
        winner,
        message: swap ? message : x.message,
        day: x.day + Number(swap && phase === "night"),
        ...(swap ? { deadline: 0, left: x.duration } : {}),
      },
      "دفتر",
      !swap && !winner,
    );
  }
  function select(
    label: string,
    list: number[],
    val: number,
    on: (v: number) => void,
  ) {
    return (
      <label>
        {label}
        <select
          aria-label={label}
          value={val}
          onChange={(e) => on(+e.target.value)}
        >
          <option value="-1">—</option>
          {list.map((i) => (
            <option key={i} value={i}>
              {name(i)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function close(i: number) {
    const win =
      i < 0
        ? live.length === 3 && active(12)
          ? "خوب • شهردار"
          : ""
        : death(p, d, i, "exec");
    d.execution = i;
    d.ballots = [];
    d.guard = d.poison = d.master = -1;
    store(
      i >= 0 ? "اعدام " + name(i) : "بدون اعدام",
      "night",
      win,
      i >= 0 ? "اعدام • " + name(i) : "بدون اعدام",
    );
  }
  const order =
    x.day === 1 ? [17, 0, 1, 2, 3, 4, 5, 13, 18] : [17, 7, 21, 6, 4, 5, 13, 18];
  const evil = (i: number) => Number(p[i].r >= 17);
  const shown = (i: number) => faceRole(d, p[i].r);
  const guide = (r: number, i: number) => {
    if (r === 3)
      return (
        "جفت‌ها • " +
        f(all.filter((k) => evil(k) && evil((k + 1) % p.length)).length)
      );
    if (r === 4) {
      const k = live.indexOf(i);
      return (
        "همسایه‌های شر • " +
        f(
          evil(live[(k + live.length - 1) % live.length]) +
            evil(live[(k + 1) % live.length]),
        )
      );
    }
    if (r === 6) return d.execution >= 0 ? tb[p[d.execution].r] : "بدون اعدام";
    if (r === 5) return "مثبت کاذب • " + name(d.red);
    if (r <= 2)
      return (
        "گزینه‌های واقعی • " +
        live
          .filter(
            (k) =>
              k !== i && kind(p[k].r) === ["شهروند", "بیگانه", "مینیون"][r],
          )
          .map((k) => name(k) + " " + tb[p[k].r])
          .join("، ")
      );
    return "";
  };
  return (
    <section className="board">
      <h2>دفتر داستان‌گو · {f(live.length)} زنده</h2>
      <p>
        فقط گرداننده ببیند. پاسخ‌های پیشنهادی را با توجه به مسمومیت، مستی، جاسوس
        و گوشه‌نشین تعدیل کنید.
      </p>
      <details>
        <summary>گریمور · نقش و وضعیت</summary>
        {p.map((a, i) => (
          <div className="ledger" key={i}>
            <b>
              {f(i + 1)} · {a.name} • {tb[a.r]}{" "}
              {a.r === 14 && "← " + tb[d.mask]} {i === d.poison && "☠ مسموم"}{" "}
              {a.dead && (a.ghost ? "· مرده با رأی" : "· مرده بدون رأی")}
            </b>
            <p>{a.note}</p>
            <button
              onClick={() => {
                const val = prompt("یادداشت محرمانه", a.note);
                if (val !== null) {
                  a.note = val;
                  store("یادداشت " + a.name);
                }
              }}
            >
              یادداشت
            </button>
            <button
              onClick={() => {
                if (confirm("وضعیت حیات بازیکن تغییر کند؟")) {
                  a.dead = !a.dead;
                  store("اصلاح دستی " + a.name);
                }
              }}
            >
              {a.dead ? "احیا" : "مرگ دستی"}
            </button>
            {a.r >= 17 && a.r < 21 && !a.dead && (
              <button
                onClick={() => {
                  if (confirm("جانشینی شیطان؟")) {
                    a.r = 21;
                    store("جانشین " + a.name);
                  }
                }}
              >
                جانشین
              </button>
            )}
          </div>
        ))}
      </details>
      {night ? (
        <>
          {x.day === 1 && p.length >= 7 && (
            <article>
              معارفهٔ شر •{" "}
              {live
                .filter(evil)
                .map((i) => name(i) + " (" + tb[p[i].r] + ")")
                .join("، ")}
              <p>بلوف‌های ایمپ • {d.bluffs.map((r) => tb[r]).join("، ")}</p>
            </article>
          )}
          {order.map((r) => {
            const i = live.find((k) => shown(k) === r);
            if (i === undefined) return null;
            const field =
              r === 17
                ? "poison"
                : r === 7
                  ? "guard"
                  : r === 13
                    ? "master"
                    : null;
            return (
              <article key={r}>
                <b>
                  {tb[r]} · {name(i)}
                </b>
                <p>{help[r]}</p>
                {(p[i].r === 14 || d.poison === i) && (
                  <strong>قدرت غیرفعال است</strong>
                )}
                <p>{guide(r, i)}</p>
                {field &&
                  select(
                    tb[r],
                    all.filter((k) => k !== i || r === 17),
                    d[field],
                    (j) => {
                      d[field] = j;
                      store(tb[r] + " ← " + name(j));
                    },
                  )}
                {r === 5 && (
                  <>
                    {select("نفر اول", all, to, T)}
                    {select(
                      "نفر دوم",
                      all.filter((k) => k !== to),
                      second,
                      S,
                    )}
                    {to >= 0 && second >= 0 && to !== second && (
                      <p>
                        {[to, second].some((k) => k === d.red || p[k].r === 21)
                          ? "بله"
                          : "خیر"}
                      </p>
                    )}
                  </>
                )}
              </article>
            );
          })}
          {x.day > 1 && (
            <article>
              {select("هدف ایمپ", all, by, (k) => {
                A(-1);
                B(k);
              })}
              {by >= 0 &&
                by === find(21) &&
                select(
                  "مینیون جانشین",
                  live.filter((i) => p[i].r >= 17 && p[i].r < 21),
                  alternate,
                  A,
                )}
              {by >= 0 &&
                by === find(12) &&
                select("انحراف اختیاری شهردار", live, alternate, A)}
            </article>
          )}
          <button
            className="primary"
            disabled={
              x.day > 1 &&
              (by < 0 ||
                (by === find(21) &&
                  active(21) &&
                  alternate < 0 &&
                  live.some((i) => p[i].r >= 17 && p[i].r < 21)))
            }
            onClick={() => {
              const victim =
                x.day === 1
                  ? -1
                  : by === find(12) && active(12) && live.includes(alternate)
                    ? alternate
                    : by;
              const hit =
                victim >= 0 &&
                active(21) &&
                !p[victim].dead &&
                !(active(11) && victim === find(11)) &&
                !(victim === d.guard && active(7));
              if (
                hit &&
                p[victim].r === 8 &&
                victim !== d.poison &&
                !confirm(
                  "کلاغ‌بان را بیدار کنید و نقش فرد انتخابی او را بگویید. انجام شد؟",
                )
              )
                return;
              const win = hit
                ? death(
                    p,
                    d,
                    victim,
                    "night",
                    by === victim && victim === find(21) ? alternate : -1,
                  )
                : "";
              const msg = hit ? "مرگ شب • " + name(victim) : "شب بدون مرگ";
              store(msg, "day", win, msg);
            }}
          >
            اعلام صبح
          </button>
        </>
      ) : (
        <>
          <h3>نامزدی و رأی · حد نصاب {f(need)}</h3>
          {select(
            "نامزدکننده",
            live.filter((i) => !d.ballots.some((v) => v.by === i)),
            by,
            B,
          )}
          {select(
            "نامزد اعدام",
            all.filter((i) => !d.ballots.some((v) => v.to === i)),
            to,
            T,
          )}
          {by >= 0 && to >= 0 && (
            <>
              <p>رأی‌ها را به ترتیب دور میز ثبت کنید.</p>
              {all
                .map((i) => (i + to + 1) % p.length)
                .filter((i) => !p[i].dead || p[i].ghost)
                .map((i) => (
                  <button
                    key={i}
                    className={votes.includes(i) ? "on" : ""}
                    onClick={() =>
                      V(
                        votes.includes(i)
                          ? votes.filter((k) => k !== i)
                          : [...votes, i],
                      )
                    }
                  >
                    {name(i)}
                    {p[i].dead ? " · آخرین رأی" : ""}
                  </button>
                ))}
              <button
                className="primary"
                onClick={() => {
                  if (p[to].r === 9 && !d.used.includes(9)) {
                    d.used.push(9);
                    if (active(9) && p[by].r < 13) {
                      close(by);
                      return;
                    }
                  }
                  if (
                    active(13) &&
                    votes.includes(find(13)) &&
                    !votes.includes(d.master)
                  )
                    return alert("رأی ارباب پیشخدمت را بررسی کنید.");
                  votes.forEach((i) => {
                    if (p[i].dead) p[i].ghost = false;
                  });
                  d.ballots.push({ by, to, count: votes.length, need });
                  store("نامزدی " + name(to) + " • " + f(votes.length));
                  B(-1);
                  T(-1);
                  V([]);
                }}
              >
                ثبت {f(votes.length)} رأی
              </button>
            </>
          )}
          {d.ballots.map((v) => (
            <p key={v.by}>
              {name(v.by)} ← {name(v.to)} · {f(v.count)}
            </p>
          ))}
          <button
            className="primary"
            onClick={() => {
              if (confirm("پایان نامزدی‌ها؟")) close(leader);
            }}
          >
            {leader < 0 ? "پایان روز بدون اعدام" : "اعدام " + name(leader)}
          </button>
          {find(10) >= 0 && !d.used.includes(10) && (
            <details>
              <summary>شلیک شکارچی</summary>
              {select("هدف شکارچی", live, second, S)}
              <button
                disabled={second < 0}
                onClick={() => {
                  d.used.push(10);
                  const hit = active(10) && p[second].r === 21;
                  const win = hit ? death(p, d, second, "shot") : "";
                  store(
                    hit ? "شکار " + name(second) : "شلیک ناموفق",
                    "day",
                    win,
                  );
                  B(-1);
                  T(-1);
                  V([]);
                }}
              >
                اجرای شلیک
              </button>
            </details>
          )}
        </>
      )}
      <details>
        <summary>تاریخچهٔ محرمانه</summary>
        {s.history.map((v, j) => (
          <p key={j}>{v}</p>
        ))}
      </details>
    </section>
  );
}
