import { DonPreview } from "./don";
import { Trailer } from "./trailer";
import { Screening } from "./screening";
import { cues } from "./perform";
import { government, parties, type Gov } from "./parliament";
import { House } from "./house";
import { brew, faceRole, help, tb, kind, type Brew } from "./brewing";
import { Book } from "./grimoire";
import { classicDeck, classicActions, classicNight } from "./engine";
import { Fog, WorldGallery } from "./world-ui";
import { council, worlds } from "./world";
import "./world.css";
import { art, Portrait, Gallery, Scene, scripts } from "./cinema";
import { useState as use, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Eye,
  ChevronLeft,
  Users,
  Lock,
  ArrowRight,
  Download,
  CloudCheck,
  Clock3,
  EyeOff,
} from "lucide-react";
import "@fontsource-variable/vazirmatn";
import "./style.css";
import { games, sub, rules, phases, actions, f } from "./fa";
import {
  gang,
  uniqueRoles,
  roles,
  hints,
  shuffle,
  options,
  dawn,
  tally,
  outcome,
} from "./engine";
import { read, save, hash, salt, backup, restore, type State } from "./vault";
import { validate, type Pack } from "./pack";
const arr = (n: number) => Array.from({ length: n }, (_, i) => i);
function CastPreview({ g }: { g: number }) {
  const [j, set] = use(g === 1 ? 22 : 0);
  return (
    <details className="casting">
      <summary>پرتره و اجرای سه‌بعدی نقش‌ها</summary>
      <CastPlayer g={g} j={j} set={set} />
    </details>
  );
}
function CastPlayer({
  g,
  j,
  set,
}: {
  g: number;
  j: number;
  set: (n: number) => void;
}) {
  const list = g === 1 ? parties : tb,
    base = g === 1 ? 22 : 0;
  return (
    <>
      <h3>{list[j - base]}</h3>
      <Portrait key={j} i={cues[j][0]} cue={j} />
      <p>
        {g === 2
          ? help[j]
          : j === 22
            ? "پنج سیاست لیبرال را تصویب کنید."
            : j === 24
              ? "پس از سه سیاست فاشیستی، انتخاب شما به صدراعظمی بازی را تمام می‌کند."
              : "وابستگی حزبی خود را مخفی نگه دارید."}
      </p>
      <div className="castbuttons">
        {list.map((name, k) => (
          <button
            type="button"
            className={j === k + base ? "on" : ""}
            key={k}
            onClick={() => set(k + base)}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}
function App() {
  const [state, set] = use<State>(),
    [ready, readySet] = use(false),
    [game, choose] = use(-1),
    [intro, tease] = use(false),
    [data, load] = use<Pack>(),
    [names, namesSet] = use(Array(15).fill("") as string[]),
    [n, size] = use(8),
    [standard, standardSet] = use(true),
    [classic, setClassic] = use(true),
    [pin, code] = use(""),
    [duration, time] = use(90),
    [open, unlock] = use(false),
    [see, show] = use(false),
    [seen, mark] = use(false),
    [now, tick] = use(Date.now()),
    [cached, cache] = use(false),
    [busy, wait] = use(false),
    [expose, reveal] = use(false),
    [moves, move] = use<number[]>([]),
    [votes, vote] = use<number[][]>([]),
    [tries, fail] = use(0),
    [until, block] = use(0);
  const last = useRef(Date.now()),
    epoch = useRef(0),
    held = useRef(0);
  const x = state!,
    g = x?.g ?? game;
  const deck = g === 0 && classic && n >= 8 ? classicDeck(n) : arr(n);
  const clue = (r: number) =>
    (x ? x.classic : classic) && g === 0
      ? ((
          {
            1: "هر شب با دیگر اعضای مافیا یک شهروند را برای حذف انتخاب کنید. با برابری تعداد دو گروه برنده می‌شوید.",
            3: "هر شب یک نفر دیگر را بررسی کن. همهٔ اعضای مافیا استعلام مثبت دارند.",
          } as Record<number, string>
        )[r] ?? hints[r])
      : hints[r];
  const original = g > 0 && standard && !data;
  function lock() {
    epoch.current++;
    unlock(false);
    show(false);
    mark(false);
    code("");
    reveal(false);
    move([]);
    vote([]);
  }
  useEffect(() => {
    read()
      .then((v) => {
        set(v);
        readySet(true);
      })
      .catch(() => alert("حافظهٔ محلی در دسترس نیست"));
    const reset = () => {
      last.current = Date.now();
    };
    const timer = setInterval(() => {
      tick(Date.now());
      if (Date.now() - last.current > 60000) {
        lock();
        reset();
      }
      if (Date.now() - held.current > 12000) show(false);
    }, 500);
    for (const k of ["blur", "pagehide", "popstate", "visibilitychange"])
      window.addEventListener(k, lock);
    for (const k of ["pointerdown", "keydown", "input"])
      window.addEventListener(k, reset);
    if (
      location.protocol !== "file:" &&
      "serviceWorker" in navigator &&
      location.port !== "5173"
    ) {
      navigator.serviceWorker.onmessage = (e) => cache(e.data === true);
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then((r) => r.active?.postMessage("check"))
        .catch(() => cache(false));
    }
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (intro) {
      const t = setTimeout(() => tease(false), 8700);
      return () => clearTimeout(t);
    }
  }, [intro]);
  async function commit(next: State | undefined, label: string, stay = false) {
    if (busy) return;
    wait(true);
    try {
      await save(state, next, label);
      set(next);
      if (!stay) {
        lock();
        window.scrollTo(0, 0);
      }
      choose(-1);
      load(undefined);
    } catch {
      alert(
        "ذخیره انجام نشد. فضای دستگاه یا باز بودن میز در برگهٔ دیگر را بررسی کنید و صفحه را تازه کنید.",
      );
    } finally {
      wait(false);
    }
  }
  function change(patch: Partial<State>, label: string, stay = false) {
    return commit({ ...x, ...patch }, label, stay);
  }
  async function start() {
    const list = names
      .slice(0, n)
      .map((s) => s.trim().replaceAll("ي", "ی").replaceAll("ك", "ک"));
    if (
      list.includes("") ||
      new Set(list).size < n ||
      duration < 1 ||
      duration > 3600 ||
      !Number.isInteger(duration)
    )
      return alert(
        "نام‌ها باید کامل و متفاوت و زمان بین ۱ تا ۳۶۰۰ ثانیه باشد.",
      );
    if (g !== 1 && !/^\d{6}$/.test(pin)) return alert("رمز شش‌رقمی وارد کنید");
    const s = salt(),
      token = epoch.current;
    wait(true);
    try {
      const house = original && g === 1 ? government(n) : undefined,
        book = original && g === 2 ? brew(n) : undefined;
      const ids =
        house?.roles ??
        book?.roles ??
        shuffle(
          data
            ? Object.entries(data.setupTable[n]).flatMap(([k, c]) =>
                shuffle(
                  data.roles.flatMap((r, i) => (r.category === k ? [i] : [])),
                ).slice(0, c),
              )
            : deck,
        );
      const digest = g === 1 ? "" : String(await hash(pin, s));
      if (token !== epoch.current) return;
      navigator.storage?.persist?.().catch(() => {});
      await commit(
        {
          version: 1,
          classic: g === 0 && classic,
          house: JSON.stringify(house),
          book: JSON.stringify(book),
          physical: g !== 0 && !data && !original,
          id: salt(),
          g,
          data,
          p: list.map((name, i) => ({
            name,
            r: ids[i],
            dead: false,
            note: "",
            ghost: true,
          })),
          pin: digest,
          salt: s,
          phase: original
            ? "deal"
            : g === 2
              ? data
                ? "prepare"
                : "night"
              : g === 1 && !data
                ? "day"
                : "deal",
          day: 1,
          index: 0,
          spent: [],
          candidates: [],
          votes: [],
          message: "",
          winner: "",
          duration,
          deadline: 0,
          left: duration,
          log: [],
        },
        "آغاز",
      );
    } finally {
      wait(false);
    }
  }
  async function auth() {
    const token = epoch.current;
    wait(true);
    try {
      const bytes = await hash(pin, x.salt);
      if (token !== epoch.current) return;
      code("");
      if (
        bytes.reduce((a, b, i) => a | (b ^ Number(x.pin.split(",")[i])), 0) ===
        0
      )
        unlock(true);
      else {
        fail(tries + 1);
        block(Date.now() + Math.min(60000, 1000 * 2 ** tries));
        alert("رمز اشتباه است");
      }
    } finally {
      wait(false);
    }
  }
  async function file(a?: File, restoreMode = false) {
    if (!a) return;
    try {
      if (a.size > (restoreMode ? 8000000 : 250000)) throw Error();
      if (restoreMode) {
        const pass = prompt("عبارت عبور پشتیبان");
        if (!pass) return;
        const y = await restore(await a.arrayBuffer(), pass);
        if (confirm("جلسه روی این دستگاه بازیابی شود؟"))
          await commit({ ...y, id: salt() }, "بازیابی");
      } else {
        const d = validate(JSON.parse(await a.text()));
        if (
          d.gameId !== (g === 2 ? "clocktower" : "council") ||
          (g === 1 && d.maxPlayers > 10)
        )
          throw Error();
        load(d);
        size(d.minPlayers);
      }
    } catch {
      alert("فایل، نسخه یا عبارت عبور معتبر نیست");
    }
  }
  const picker = (restoreMode = false) => (
    <label className="upload">
      <Download />
      {restoreMode ? "بازیابی پشتیبان" : "ورود بستهٔ نقش (JSON)"}
      <input
        type="file"
        onChange={(e) => {
          file(e.target.files?.[0], restoreMode);
          e.target.value = "";
        }}
      />
    </label>
  );
  const password = (
    <input
      type="password"
      autoComplete="off"
      inputMode="numeric"
      placeholder="رمز شش‌رقمی گرداننده"
      value={pin}
      maxLength={6}
      onChange={(e) =>
        code(
          e.target.value.replace(/[۰-۹]/g, (c) =>
            String(c.charCodeAt(0) - 1776),
          ),
        )
      }
    />
  );
  const header = (
    <header>
      <strong>
        <img src="/icon.png" />
        میز سایه
      </strong>
      {state ? (
        <button onClick={lock}>
          <Lock size={16} />
          پوشاندن
        </button>
      ) : g >= 0 ? (
        <button
          onClick={() => {
            choose(-1);
            lock();
            tease(false);
          }}
        >
          <ArrowRight />
          بازگشت
        </button>
      ) : (
        <button
          onClick={() =>
            location.protocol === "file:"
              ? alert("این نسخه مستقل است و بدون اینترنت اجرا می‌شود.")
              : navigator.serviceWorker?.controller?.postMessage("retry")
          }
        >
          <CloudCheck size={17} />
          {location.protocol === "file:"
            ? "نسخهٔ آفلاین"
            : cached
              ? "کش آماده است"
              : "بررسی کش"}
        </button>
      )}
    </header>
  );
  if (!ready) return <main>در حال خواندن میز…</main>;
  if (!state && g < 0)
    return (
      <main>
        {header}
        <section>
          <small>کتابخانهٔ بازی‌ها</small>
          <h1>امشب چی بازی کنیم؟</h1>
        </section>
        <div className="library">
          {games.map((title, i) => (
            <button
              key={i}
              className={"cover c" + i}
              onClick={() => {
                choose(i);
                standardSet(true);
                load(undefined);
                size(8);
                tease(!matchMedia("(prefers-reduced-motion: reduce)").matches);
              }}
            >
              <span className="art" />
              <span className="copy">
                <em>۰{f(i + 1)} ━━━</em>
                <b>{title}</b>
                <span>
                  <Users size={16} />
                  {sub[i]}
                </span>
              </span>
              <ChevronLeft />
            </button>
          ))}
        </div>
        <DonPreview />
        <Screening />
        <footer>
          {picker(true)}
          <span>یک گوشی · یک میز</span>
        </footer>
      </main>
    );
  if (!state)
    return (
      <main className={"c" + g}>
        {header}
        {intro ? (
          <Trailer g={g} skip={() => tease(false)} />
        ) : (
          <>
            <h1>{games[g]}</h1>
            <button className="replayFilm" onClick={() => tease(true)}>
              ▶ پخش تیزر {games[g]}
            </button>
            {g === 0 && (
              <div className="row">
                {["مافیای کلاسیک", "پدرخوانده"].map((label, i) => (
                  <button
                    key={i}
                    aria-pressed={classic === (i === 0)}
                    className={classic === (i === 0) ? "primary" : ""}
                    onClick={() => setClassic(i === 0)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <p>
              {g === 0 && classic
                ? "شب اول معارفه است. از روز اول رأی‌گیری دارید. با دست‌کم نصف آرای زنده‌ها به دفاع می‌روید و با بیش از نصف حذف می‌شوید. شب، مافیا یک هدف انتخاب می‌کند، دکتر یک نفر را نجات می‌دهد و کارآگاه یک نفر را بررسی می‌کند. با حذف آخرین مافیا، شهر و با برابری دو گروه، مافیا می‌برد."
                : original
                  ? g === 1
                    ? "لیبرال‌ها با پنج سیاست یا حذف هیتلر پیروز می‌شوند. فاشیست‌ها با شش سیاست یا انتخاب هیتلر به صدراعظمی پس از سه سیاست فاشیستی برنده‌اند."
                    : "Trouble Brewing · یک داستان‌گو جدا از بازیکنان لازم است. خوب‌ها باید شیطان را از بین ببرند. شر با زنده ماندن شیطان در جمع دو بازمانده برنده می‌شود."
                  : rules[g]}
            </p>
            {g !== 0 && (
              <>
                <div className="row">
                  <button
                    className={original ? "primary" : ""}
                    onClick={() => {
                      standardSet(true);
                      load(undefined);
                    }}
                  >
                    {g === 1 ? "Secret Hitler" : "Trouble Brewing"}
                  </button>
                  <button
                    className={!data && !standard ? "primary" : ""}
                    onClick={() => {
                      standardSet(false);
                      load(undefined);
                    }}
                  >
                    کارت فیزیکی
                  </button>
                </div>
                {original ? (
                  <>
                    <article>
                      <b>
                        {g === 1
                          ? f(n - 1 - Math.floor((n - 3) / 2)) +
                            " لیبرال · " +
                            f(Math.floor((n - 3) / 2)) +
                            " فاشیست · ۱ هیتلر"
                          : "۲۲ نقش · شب و روز · نامزدی و اعدام"}
                      </b>
                    </article>
                    <CastPreview key={g} g={g} />
                    <details>
                      <summary>راهنمای بازی و نقش‌ها</summary>
                      {g === 1 ? (
                        <>
                          <p>
                            در میز ۵ و ۶ نفره اعضای شر یکدیگر را می‌شناسند. از ۷
                            نفر به بالا هیتلر هم‌تیمی‌ها را نمی‌بیند. پس از بحث
                            و معرفی صدراعظم، گوشی را برای ثبت رأی بگردانید. رأی
                            همه با هم آشکار می‌شود.
                          </p>
                          <p>
                            اکثریت مطلق دولت را انتخاب می‌کند. رئیس‌جمهور از سه
                            سیاست یکی را دور می‌اندازد و صدراعظم از دو کارت یکی
                            را تصویب می‌کند. سه شکست متوالی باعث تصویب خودکار
                            بدون قدرت می‌شود. بعد از پنجمین سیاست فاشیستی وتوی
                            توافقی ممکن است.
                          </p>
                        </>
                      ) : (
                        tb.map((r, j) => (
                          <p key={j}>
                            <b>
                              {r} · {kind(j)}
                            </b>{" "}
                            {help[j]}
                          </p>
                        ))
                      )}
                    </details>
                  </>
                ) : (
                  <article>
                    <strong>
                      {data
                        ? "سناریوی انتخابی • " + data.scriptName
                        : "کارت‌های خودتان"}
                    </strong>
                    {data ? (
                      <button
                        onClick={() => {
                          load(undefined);
                          size(8);
                        }}
                      >
                        بازی با کارت‌های خودم
                      </button>
                    ) : (
                      <p>
                        {g === 1
                          ? "کارت‌ها را خودتان پخش کنید. این میز زمان و رأی‌های مخفی را ثبت می‌کند."
                          : "کارت‌ها را خودتان پخش کنید. گرداننده شب اول را با ثبت نقش هر صندلی شروع می‌کند."}
                      </p>
                    )}
                    <button
                      onClick={() =>
                        document.getElementById("seats")?.scrollIntoView()
                      }
                    >
                      رفتن به چیدمان میز
                    </button>
                  </article>
                )}
              </>
            )}
            {g !== 0 && (
              <button
                onClick={() =>
                  document.getElementById("seats")?.scrollIntoView()
                }
              >
                چیدمان بازیکنان
              </button>
            )}
            {g !== 0 && (
              <details>
                <summary>بایگانی سناریوهای مستقل</summary>
                <button onClick={() => standardSet(false)}>
                  نمایش سناریوهای قبلی
                </button>
              </details>
            )}
            {g !== 0 && !original && (
              <>
                <button
                  className="primary"
                  onClick={() => {
                    load(worlds[g - 1]);
                    size(8);
                  }}
                >
                  {worlds[g - 1].scriptName} • {g === 1 ? "۵ تا ۱۰" : "۵ تا ۱۵"}{" "}
                  نفر
                </button>
                <WorldGallery g={g} />
              </>
            )}
            {g === 0 && (
              <div className="move">
                <label>
                  تعداد بازیکنان مافیا
                  <select
                    aria-label="تعداد بازیکنان مافیا"
                    value={n}
                    onChange={(e) => size(+e.target.value)}
                  >
                    {arr(8).map((j) => (
                      <option key={j} value={j + 8}>
                        {f(j + 8)} نفر
                      </option>
                    ))}
                  </select>
                </label>
                <strong>
                  {f(deck.filter(gang).length)} مافیا •{" "}
                  {f(n - deck.filter(gang).length)} شهر
                </strong>
                <p>
                  مافیا •{" "}
                  {deck
                    .filter((r) => gang(r))
                    .map((r) => roles[r])
                    .join("، ")}
                </p>
                <p>
                  شهر •{" "}
                  {deck
                    .filter((r) => !gang(r))
                    .map((r) => roles[r])
                    .join("، ")}
                </p>
              </div>
            )}
            {!original && <Gallery g={g} />}
            {g !== 0 && !original && (
              <>
                <button
                  className="primary"
                  onClick={() => {
                    load(scripts[g - 1]);
                    size(5);
                  }}
                >
                  سناریوی پنج‌نفره • {scripts[g - 1].scriptName}
                </button>
                {data && (
                  <button
                    onClick={() => {
                      load(undefined);
                      size(8);
                    }}
                  >
                    لغو انتخاب سناریو
                  </button>
                )}
              </>
            )}
            {g === 0 ? (
              <details>
                <summary>راهنمای نقش‌ها</summary>
                {[...new Set(deck)].map((i) => (
                  <p key={i}>
                    {roles[i]} • {clue(i)}
                  </p>
                ))}
              </details>
            ) : (
              picker()
            )}
            {data && (
              <p>
                {data.scriptName} • {data.exceptions}
              </p>
            )}
            {
              <>
                <h3 id="seats">بازیکنان به ترتیب صندلی</h3>
                {g !== 0 && (
                  <select value={n} onChange={(e) => size(+e.target.value)}>
                    {arr(16)
                      .filter(
                        (i) =>
                          i >= (data?.minPlayers ?? 5) &&
                          i <= (data?.maxPlayers ?? (g === 2 ? 15 : 10)),
                      )
                      .map((i) => (
                        <option key={i} value={i}>
                          {f(i)} نفر
                        </option>
                      ))}
                  </select>
                )}
                <div className="grid">
                  {arr(n).map((i) => (
                    <input
                      key={i}
                      maxLength={32}
                      placeholder={"صندلی " + f(i + 1)}
                      value={names[i]}
                      onChange={(e) =>
                        namesSet(
                          names.map((v, j) => (j === i ? e.target.value : v)),
                        )
                      }
                    />
                  ))}
                </div>
                <p>زمان گفت‌وگو به ثانیه</p>
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => time(+e.target.value)}
                />
                {g !== 1 && (
                  <>
                    <p>
                      رمز را به خاطر بسپارید. در صورت فراموشی فقط حذف جلسه ممکن
                      است.
                    </p>
                    {password}
                  </>
                )}
                <button className="primary" disabled={busy} onClick={start}>
                  تشکیل میز <ChevronLeft />
                </button>
              </>
            }
          </>
        )}
      </main>
    );

  const { p, phase, index } = x,
    person = p[index],
    alive = arr(p.length).filter((i) => !p[i].dead);
  const house: Gov | undefined = x.house ? JSON.parse(x.house) : undefined,
    book: Brew | undefined = x.book ? JSON.parse(x.book) : undefined;
  const role = (i: number) =>
    house
      ? parties[p[i].r]
      : book
        ? tb[p[i].r]
        : (x.data?.roles[p[i].r].name ??
          (g === 0 ? roles[p[i].r] : p[i].card || "کارت فیزیکی"));
  const title = (
    <>
      <small>
        {games[g]} · دور {f(x.day)}
      </small>
      <h2>{phases[phase]}</h2>
    </>
  );
  const clear = (
    <details>
      <summary>مدیریت جلسه</summary>
      {(open || g === 1) && (
        <button
          onClick={async () => {
            const pass = prompt(
              "عبارت مستقل حداقل ۱۰ نویسه‌ای انتخاب کنید. فراموشی آن قابل جبران نیست.",
            );
            if (!pass || pass.length < 10) return;
            const a = document.createElement("a");
            a.href = URL.createObjectURL(await backup(x, pass));
            a.download = "shadow.bin";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          }}
        >
          ذخیرهٔ پشتیبان رمزدار
        </button>
      )}
      <button
        onClick={() => {
          if (
            confirm("جلسه حذف شود؟") &&
            confirm("تمام پیشرفت این میز پاک می‌شود. مطمئنید؟")
          )
            commit(undefined, "حذف");
        }}
      >
        پاک کردن میز
      </button>
    </details>
  );
  const btn = (label: string, fn: () => unknown, disabled = false) => (
    <button className="primary" disabled={busy || disabled} onClick={fn}>
      {label}
    </button>
  );
  if (house && phase !== "deal")
    return (
      <main className="c1">
        {header}
        <h1>Secret Hitler</h1>
        {house.stage === "nom" && !house.win && (
          <details>
            <summary>زمان گفت‌وگو</summary>
            <p>
              {f(
                x.deadline
                  ? Math.max(0, Math.ceil((x.deadline - now) / 1000))
                  : x.duration,
              )}{" "}
              ثانیه
            </p>
            <button
              disabled={busy}
              onClick={() =>
                change(
                  { deadline: x.deadline ? 0 : Date.now() + x.duration * 1000 },
                  "زمان",
                )
              }
            >
              {x.deadline ? "بازنشانی" : "آغاز گفت‌وگو"}
            </button>
          </details>
        )}
        <House
          busy={busy}
          names={p.map((a) => a.name)}
          s={house}
          send={(v) =>
            change(
              {
                house: JSON.stringify(v),
                deadline: 0,
                phase: v.win ? "end" : "day",
                winner: v.win,
                day: v.round,
              },
              "دولت",
            )
          }
        />
        {clear}
      </main>
    );
  const senate =
    g === 1 &&
    x.data?.packId === "vote36" &&
    x.data.scriptName === worlds[0].scriptName;
  const fog =
    g === 2 &&
    x.data?.packId === "fog36" &&
    x.data.scriptName === worlds[1].scriptName;
  if (phase === "deal" || phase === "vote") {
    const deal = phase === "deal",
      lastOne = index === p.length - 1;
    function advance(v = -1) {
      const records = deal ? [] : [...x.votes, [v]];
      if (senate && !deal && lastOne)
        return change(council(x, records), "انتخابات");
      change(
        {
          index: lastOne ? 0 : index + 1,
          phase: lastOne
            ? deal
              ? g === 0
                ? "intro"
                : g === 2
                  ? "night"
                  : "day"
              : "result"
            : phase,
          votes: records,
        },
        deal ? "تحویل" : "رأی",
      );
    }
    return (
      <main className={"c" + g}>
        {header}
        {title}
        <article>
          گوشی را به <b>{person.name}</b> بدهید
          <p>
            {f(index + 1)} از {f(p.length)}
          </p>
        </article>
        {deal ? (
          <>
            <button
              className="private"
              data-game={g}
              onBlur={() => show(false)}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                held.current = Date.now();
                mark(true);
                show(true);
              }}
              onPointerUp={() => show(false)}
              onPointerCancel={() => show(false)}
              onLostPointerCapture={() => show(false)}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (e.key === " " && !e.repeat) {
                  held.current = Date.now();
                  mark(true);
                  show(true);
                }
              }}
              onKeyUp={() => show(false)}
            >
              {see ? (
                <span className="flip" dir="rtl">
                  {house ? (
                    <>
                      {person.r < 3 && (
                        <Portrait
                          i={cues[22 + person.r][0]}
                          cue={22 + person.r}
                        />
                      )}
                      <b>{parties[person.r]}</b>
                      <p>عضویت • {parties[Number(person.r > 0)]}</p>
                      {(person.r === 1 || (person.r === 2 && p.length <= 6)) &&
                        p.map((a, i) =>
                          i !== index && a.r > 0 ? (
                            <p key={i}>
                              {a.name} • {parties[a.r]}
                            </p>
                          ) : null,
                        )}
                    </>
                  ) : book ? (
                    <>
                      <Portrait
                        i={cues[faceRole(book, person.r)][0]}
                        cue={faceRole(book, person.r)}
                      />
                      <b>{tb[faceRole(book, person.r)]}</b>
                      <p>{kind(faceRole(book, person.r))}</p>
                      {help[faceRole(book, person.r)]}
                    </>
                  ) : (
                    <>
                      <Portrait
                        i={art(g, person.r, x.data?.roles[person.r].artKey)}
                      />
                      <b>{role(index)}</b>
                      {x.data?.roles[person.r].description ?? clue(person.r)}
                    </>
                  )}
                </span>
              ) : (
                <>
                  <Eye />
                  برای دیدن نقش نگه دارید
                </>
              )}
            </button>
            {btn("دیدم، گوشی را تحویل می‌دهم", () => advance(), !seen || see)}
          </>
        ) : !see ? (
          btn("آمادهٔ رأی دادن هستم", () => {
            held.current = Date.now();
            show(true);
          })
        ) : (
          <>
            {senate ? (
              <>
                <p>انتخاب نماینده • {x.data!.roles[person.r].description}</p>
                {arr(p.length)
                  .filter((j) => j !== index && !x.candidates.includes(j))
                  .map((j) => (
                    <div key={j}>
                      {btn(f(j + 1) + " • " + p[j].name, () => advance(j))}
                    </div>
                  ))}
              </>
            ) : (
              ["مخالف", "موافق", "ممتنع"].map((v, i) => (
                <div key={v}>{btn(v, () => advance(i))}</div>
              ))
            )}
          </>
        )}
        {clear}
      </main>
    );
  }
  const left = x.deadline
    ? Math.max(0, Math.ceil((x.deadline - now) / 1000))
    : x.left;
  const reset = { left: x.duration, deadline: 0 };
  const timer = (
    <div className="row">
      <Clock3 />
      {f(left)} ثانیه
      <button
        onClick={() =>
          change(
            x.deadline
              ? { left, deadline: 0 }
              : { deadline: Date.now() + left * 1000 },
            "زمان",
            true,
          )
        }
      >
        {x.deadline ? "مکث" : "شروع"}
      </button>
      <button onClick={() => change(reset, "بازنشانی", true)}>از نو</button>
    </div>
  );
  const namesOf = (ids: number[]) => ids.map((i) => p[i].name).join("، ");
  function eliminate(ids: number[], spent = x.spent) {
    const people = p.map((a, i) => ({ ...a, dead: a.dead || ids.includes(i) })),
      winner = outcome(people);
    const night = phase === "night";
    change(
      {
        ...reset,
        spent,
        p: people,
        winner,
        message: ids.length ? "حذف شد • " + namesOf(ids) : "بدون حذف",
        phase: winner ? "end" : night ? "day" : "night",
        day: x.day + Number(night),
      },
      "نتیجه",
    );
  }
  function edit(i: number, values: Partial<typeof person>) {
    change(
      { p: p.map((a, j) => (j === i ? { ...a, ...values } : a)) },
      "ویرایش",
      true,
    );
  }
  const finish = () => {
    const winner = prompt("نتیجهٔ نهایی میز");
    if (winner?.trim()) change({ winner, phase: "end" }, "پایان");
  };
  const order = x.classic ? classicActions : arr(p.length - 3);
  const resolveNight = () =>
    (x.classic ? classicNight : dawn)(p, x.spent, moves);
  let panel;
  if (phase === "end")
    panel = (
      <>
        {senate && <p>نمایندگان • {namesOf(x.candidates)}</p>}
        <Scene g={g} mode="end" label={x.winner} />
        {g === 0 && x.winner !== "مساوی" && (
          <Scene
            g={g}
            mode="defeat"
            label={"شکست " + (x.winner === "شهر" ? "مافیا" : "شهر")}
          />
        )}
        {g !== 0 && (
          <details>
            <summary>پایان بازنده‌ها</summary>
            <Scene g={g} mode="defeat" label="شکست" />
          </details>
        )}
        {expose
          ? p.map((a, i) => (
              <p key={i}>
                {a.name} • {role(i)}
              </p>
            ))
          : btn("نمایش نقش‌ها", () => {
              if (confirm("همه با نمایش نقش‌ها موافق‌اند؟")) reveal(true);
            })}
      </>
    );
  else if (senate)
    panel = (
      <>
        <h3>کرسی‌ها • {namesOf(x.candidates) || "هنوز خالی"}</h3>
        {phase === "result" ? (
          btn("دور بعد", () =>
            change(
              { ...reset, day: x.day + 1, phase: "day", message: "" },
              "دور",
            ),
          )
        ) : (
          <>
            {timer}
            {btn("انتخاب نماینده", () =>
              change({ phase: "vote", votes: [], index: 0 }, "انتخابات"),
            )}
          </>
        )}
      </>
    );
  else if (g === 1)
    panel =
      phase === "result" ? (
        <>
          {["مخالف", "موافق", "ممتنع"].map((s, i) => (
            <p key={s}>
              {s} • {f(x.votes.filter((v) => v[0] === i).length)}
            </p>
          ))}
          <button onClick={finish}>ثبت پایان بازی</button>
          {btn("دور بعد", () =>
            change(
              { ...reset, votes: [], day: x.day + 1, phase: "day" },
              "دور",
            ),
          )}
        </>
      ) : (
        <>
          {timer}
          {btn("آغاز رأی مخفی", () =>
            change({ phase: "vote", votes: [], index: 0 }, "رأی"),
          )}
          <button onClick={finish}>ثبت پایان بازی</button>
        </>
      );
  else if (!open)
    panel = (
      <>
        {phase === "day" && timer}
        <p>بازیکنان زنده • {namesOf(alive)}</p>
        {password}
        {btn("ورود گرداننده", auth, pin.length !== 6 || until > now)}
      </>
    );
  else if (book)
    panel = (
      <>
        {phase === "day" && timer}
        <Book key={phase + x.day} x={x} s={book} commit={change} />
        <button onClick={finish}>داوری نتیجهٔ نهایی</button>
      </>
    );
  else if (phase === "prepare")
    panel = (
      <>
        <p>
          برای تغییر پیشنهاد، نقش دلخواه هر صندلی را از همان دسته انتخاب کنید.
          اگر نقش در میز باشد جای دو نقش عوض می‌شود.
        </p>
        {p.map((a, i) => (
          <div key={i}>
            <p>{a.name}</p>
            <select
              value={a.r}
              onChange={(e) => {
                const r = +e.target.value;
                change(
                  {
                    p: p.map((b, j) => ({
                      ...b,
                      r: j === i ? r : b.r === r ? a.r : b.r,
                    })),
                  },
                  "تنظیم نقش",
                  true,
                );
              }}
            >
              {x.data!.roles.map(
                (r, j) =>
                  r.category === x.data!.roles[a.r].category && (
                    <option key={j} value={j}>
                      {r.name}
                    </option>
                  ),
              )}
            </select>
          </div>
        ))}
        {btn("تأیید ترکیب و توزیع", () => change({ phase: "deal" }, "تأیید"))}
      </>
    );
  else if (fog)
    panel = (
      <>
        {phase === "day" && timer}
        <Fog key={phase + x.day} x={x} change={change} busy={busy} />
      </>
    );
  else if (g === 2)
    panel = (
      <>
        <p>
          {x.data?.exceptions ??
            "دفتر محرمانه • نقش‌ها و یادداشت‌ها را فقط گرداننده وارد کند."}
        </p>
        {phase === "night" ? (
          !x.data ? (
            <p>ترتیب بیداری را از روی کارت‌ها و راهنمای خودتان اجرا کنید.</p>
          ) : (
            <p>
              نوبت شب •{" "}
              {(x.day === 1 ? x.data!.firstNightOrder : x.data!.otherNightOrder)
                .map((id) => p.findIndex((a) => x.data!.roles[a.r].id === id))
                .filter((i) => i >= 0)
                .map((i) => p[i].name + " (" + role(i) + ")")
                .join(" ← ")}
            </p>
          )
        ) : (
          timer
        )}
        {p.map((a, i) => (
          <details key={i}>
            <summary>
              {a.name} • {role(i)} {a.dead ? " (حذف)" : ""}
            </summary>
            {!x.data && (
              <button
                onClick={() => {
                  const card = prompt("نام نقش روی کارت", a.card ?? "");
                  if (card !== null)
                    edit(i, { card: card.trim().slice(0, 70) });
                }}
              >
                ثبت نقش کارت
              </button>
            )}
            <p>{a.note}</p>
            <button onClick={() => edit(i, { dead: !a.dead })}>
              {a.dead ? "بازگرداندن" : "حذف"}
            </button>
            {a.dead && (
              <button onClick={() => edit(i, { ghost: !a.ghost })}>
                {a.ghost ? "مصرف رأی آخر" : "بازگرداندن رأی"}
              </button>
            )}
            <button
              onClick={() => {
                const note = prompt(
                  (x.data?.statuses.join("، ") ?? "وضعیت") + " • یادداشت",
                  a.note,
                );
                if (note !== null) edit(i, { note });
              }}
            >
              وضعیت و یادداشت
            </button>
          </details>
        ))}
        {btn(phase === "night" ? "شروع روز" : "شروع شب", () =>
          change(
            {
              ...reset,
              phase: phase === "night" ? "day" : "night",
              day: x.day + Number(phase === "day"),
            },
            "تغییر فاز",
          ),
        )}
        <button onClick={finish}>اعلام نتیجه</button>
      </>
    );
  else if (phase === "night")
    panel = (
      <>
        {order.map((action, i) => {
          const a = actions[action],
            ids = options(p, x.spent, action);
          return (
            <div key={i}>
              <p>{a}</p>
              <select
                value={moves[i] ?? ""}
                onChange={(e) => {
                  const m = moves.slice();
                  m[i] = +e.target.value;
                  move(m);
                }}
              >
                <option value="" disabled>
                  انتخاب کنید
                </option>
                <option value="-1">{ids.length ? "انصراف" : "مکث خنثی"}</option>
                {ids.map((j) => (
                  <option key={j} value={j}>
                    {p[j].name}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
        {order.every((_, i) => moves[i] != null) &&
          resolveNight().intel.map((t) => <p key={t}>{t}</p>)}
        {btn(
          "ثبت سپیده",
          () => {
            const r = resolveNight();
            eliminate(r.dead, r.spent);
          },
          order.some((_, i) => moves[i] == null),
        )}
      </>
    );
  else if (phase === "nom" || phase === "final") {
    const final = phase === "final";
    panel = (
      <>
        <p>
          حد نصاب{" "}
          {f(
            final
              ? Math.floor(alive.length / 2) + 1
              : Math.ceil(alive.length / 2),
          )}{" "}
          • انتخاب خالی یعنی انصراف
        </p>
        {alive.map((i) => (
          <div key={i}>
            <h3>{p[i].name}</h3>
            {(final ? x.candidates : alive)
              .filter((j) => i !== j)
              .map((j) => {
                const v = votes[i] ?? [],
                  on = v.includes(j);
                return (
                  <button
                    key={j}
                    className={on ? "on" : ""}
                    onClick={() => {
                      const list = votes.slice();
                      list[i] = on
                        ? v.filter((k) => k !== j)
                        : final
                          ? [j]
                          : [...v, j];
                      vote(list);
                    }}
                  >
                    {p[j].name}
                  </button>
                );
              })}
          </div>
        ))}
        {btn("ثبت آرا", () => {
          const ids = tally(p, votes, final ? x.candidates : undefined);
          if (final || !ids.length) eliminate(ids);
          else change({ ...reset, candidates: ids, phase: "def" }, "دفاع");
        })}
      </>
    );
  } else
    panel = (
      <>
        {phase === "intro" ? (
          <p>
            مافیا بیدار شود و اعضا یکدیگر را بشناسند.{" "}
            {namesOf(alive.filter((i) => gang(p[i].r)))} • امشب اقدامی نداریم.
          </p>
        ) : (
          timer
        )}
        {phase === "def" && <p>{namesOf(x.candidates)}</p>}
        {btn("مرحلهٔ بعد", () =>
          change(
            {
              ...reset,
              message: "",
              phase:
                phase === "intro"
                  ? "day"
                  : phase === "def"
                    ? "final"
                    : x.day === 1 && !x.classic
                      ? "night"
                      : "nom",
            },
            "مرحله",
          ),
        )}
      </>
    );
  return (
    <main className={"c" + g}>
      {header}
      {title}
      {!book && ["day", "night", "intro", "result"].includes(phase) && (
        <Scene
          g={g}
          mode={phase === "day" ? "day" : "night"}
          label={x.data?.scriptName ?? games[g]}
        />
      )}{" "}
      {x.data && (
        <details>
          <summary>قوانین سناریو</summary>
          {x.data.exceptions}
        </details>
      )}{" "}
      {x.message && <p>{x.message}</p>}
      {open && (
        <>
          <button onClick={lock}>
            <EyeOff />
            بستن پنل محرمانه
          </button>
          {g === 0 && (
            <details>
              <summary>فهرست نقش‌ها</summary>
              {p.map((a, i) => (
                <p key={i}>
                  {a.name} • {role(i)} {a.dead ? "حذف" : ""}
                </p>
              ))}
            </details>
          )}
        </>
      )}
      {panel}
      {clear}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
