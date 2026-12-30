import { useState, useEffect } from "react";
import { parties, proceed, eligible, living, type Gov } from "./parliament";
import { f } from "./fa";
export function House({
  s,
  names,
  send,
  busy,
}: {
  s: Gov;
  names: string[];
  send: (s: Gov) => void;
  busy: boolean;
}) {
  const [visible, set] = useState(false);
  useEffect(() => {
    const hide = () => set(false);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    const timeout = setTimeout(hide, 30000);
    return () => {
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
      clearTimeout(timeout);
    };
  }, [visible]);
  const a = living(s),
    t = s.stage,
    actor =
      t === "vote"
        ? a[s.votes.length]
        : ["law", "forced"].includes(t)
          ? s.ch
          : s.pres;
  const go = (j: number) => {
    set(false);
    send(proceed(s, j, names));
  };
  const b = (title: string, j = 0, c = "") => (
    <button key={title + j} className={c} disabled={busy} onClick={() => go(j)}>
      {title}
    </button>
  );
  const secret = ["vote", "discard", "law", "forced", "party", "peek"].includes(
    t,
  );
  const power: Record<string, string> = {
    nom: "نامزد صدراعظمی را انتخاب کنید",
    kill: "یک نفر را حذف کنید",
    special: "رئیس‌جمهور ویژه را انتخاب کنید",
    inspect: "عضویت حزبی یک نفر را بررسی کنید",
  };
  return (
    <section className="board">
      <small>
        دور {f(s.round)} · {f(a.length)} بازیکن زنده
      </small>
      <h2>رئیس‌جمهور · {names[s.pres]}</h2>
      {s.ch >= 0 && <p>صدراعظم پیشنهادی · {names[s.ch]}</p>}
      {[0, 1].map((k) => (
        <div key={k}>
          <b>
            {parties[k]} · {f(s.track[k])} از {f(5 + k)}
          </b>
          <div className={"rail side" + k}>
            {Array.from({ length: 5 + k }, (_, i) => (
              <span className={s.track[k] > i ? "filled" : ""} key={i}>
                {f(i + 1)}
              </span>
            ))}
          </div>
        </div>
      ))}
      <p>
        شکست انتخابات {f(s.fails)} از ۳ · دسته {f(s.deck.length)} · دورریز{" "}
        {f(s.bin.length)}
      </p>
      {s.win ? (
        <>
          <h2>پیروزی {s.win}</h2>
          <details>
            <summary>نمایش نقش‌ها</summary>
            {names.map((n, i) => (
              <p key={i}>
                {n} • {parties[s.roles[i]]}
              </p>
            ))}
          </details>
        </>
      ) : (
        <article>
          {secret && !visible ? (
            <>
              <h3>گوشی را به {names[actor]} بدهید</h3>
              <button
                className="primary"
                disabled={busy}
                onClick={() => set(true)}
              >
                مشاهدهٔ محرمانه
              </button>
            </>
          ) : (
            <>
              {power[t] && (
                <>
                  <h3>{power[t]}</h3>
                  {(t === "nom"
                    ? eligible(s)
                    : a.filter(
                        (i) =>
                          i !== s.pres &&
                          (t !== "inspect" || !s.checked.includes(i)),
                      )
                  ).map((i) => b(names[i], i))}
                </>
              )}
              {t === "vote" && (
                <>
                  <p>رأی {names[actor]} به دولت پیشنهادی</p>
                  {b("Ja · موافق", 1, "primary")}
                  {b("Nein · مخالف")}
                </>
              )}
              {t === "result" && (
                <>
                  <h3>
                    {s.votes.filter(Boolean).length > a.length / 2
                      ? "دولت انتخاب شد"
                      : "دولت رد شد"}
                  </h3>
                  {a.map((v, i) => (
                    <p key={v}>
                      {names[v]} • {s.votes[i] ? "موافق" : "مخالف"}
                    </p>
                  ))}
                  {b("ادامه")}
                </>
              )}
              {["discard", "law", "forced"].includes(t) && (
                <>
                  <h3>
                    {t === "discard"
                      ? "یک کارت را دور بیندازید"
                      : "یک سیاست را تصویب کنید"}
                  </h3>
                  {s.hand.map((k, j) => b(parties[k], j, "law" + k))}
                  {t === "law" && s.track[1] === 5 && b("پیشنهاد وتو", -1)}
                </>
              )}
              {t === "veto" && (
                <>
                  <p>رئیس‌جمهور، با وتو موافقید؟</p>
                  {b("پذیرش وتو", 1)}
                  {b("رد وتو")}
                </>
              )}
              {t === "peek" && (
                <>
                  <p>سه سیاست بعدی به ترتیب</p>
                  {s.deck.slice(0, 3).map((k, i) => (
                    <p key={i}>
                      {f(i + 1)} · {parties[k]}
                    </p>
                  ))}
                  {b("بستن و ادامه")}
                </>
              )}
              {t === "party" && (
                <>
                  <h3>
                    {names[s.target]} · {parties[+!!s.roles[s.target]]}
                  </h3>
                  {b("بستن و ادامه")}
                </>
              )}
            </>
          )}
        </article>
      )}
      <details>
        <summary>تاریخچهٔ عمومی</summary>
        {s.history.map((m, i) => (
          <p key={i}>{m}</p>
        ))}
      </details>
    </section>
  );
}
