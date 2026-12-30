import { validate } from "./pack.ts";
import type { State } from "./vault.ts";
const seats = [
  "بانوی دربار",
  "خزانه‌دار",
  "سفیر",
  "نقشه‌کش",
  "پیمان‌شکن",
  "دسیسه‌گر",
  "داور",
  "دبیر",
  "پیک",
  "کلیددار",
  "جاسوس",
];
const power = [
  "دور اول",
  "دور دوم",
  "دور سوم",
  "اگر به صندلی فرد رأی بدهی",
  "دور دوم",
  "دور سوم",
  "اگر به صندلی زوج رأی بدهی",
  "اگر به نفر بلافاصله بعد از خودت رأی بدهی",
  "اگر به نفر بلافاصله پیش از خودت رأی بدهی",
  "اگر به یکی از دو صندلی اول رأی بدهی",
  "دور اول",
];
const foe = (r: number) => [4, 5, 10].includes(r);
const shadow = (r: number) => r >= 24;
const names = [
  "کیمیاگر",
  "آینه‌بان",
  "غیب‌گو",
  "آتش‌پرست",
  "شیشه‌گر",
  "یخ‌افسون",
  "مرهم‌ساز",
  "سنگ‌تراش",
  "زره‌پوش",
  "گیاه‌شناس",
  "پَرپوش",
  "نگهبان زرین",
  "کلاغ‌بان",
  "نوازنده",
  "دریابان",
  "کماندار",
  "راهب",
  "کتابدار",
  "رؤیاباف",
  "کاتب",
  "ملکهٔ ماه",
  "آهنگر",
  "آذرخش",
  "زمان‌بان",
  "گرگ مه",
  "ملکهٔ خار",
  "طاعون",
  "شوالیهٔ خاکستر",
  "عروس سرخ",
  "دیو تاریکی",
];
const skills = [
  "جناح هدف را در شب‌های فرد بفهم.",
  "بفهم هدف تو را انتخاب کرده یا نه.",
  "تعداد سایه‌های زنده را بشنو.",
  "بفهم هدف زیر حمله است یا نه.",
  "بفهم هدف در پناه است یا نه.",
  "در شب زوج هدف را محافظت کن.",
  "هر شب یک نفر دیگر را نجات بده.",
  "در شب اول به هدف زره بده.",
  "فقط خودت را در شب فرد حفظ کن.",
  "در شب فرد از دیگری محافظت کن.",
  "در شب دوم از خودت یا دیگری محافظت کن.",
  "از یک صندلی زوج محافظت کن.",
  "تعداد بازدیدکنندگان هدف را بشنو.",
  "بفهم هدف اقدامی ثبت کرده یا نه.",
  "جناح نزدیک‌ترین همسایهٔ زندهٔ بعدی خودت را بشنو.",
  "در شب دوم اگر هدف سایه باشد او را بزن.",
  "از یک صندلی فرد محافظت کن.",
  "در شب دوم نام نقش هدف را بشنو.",
  "بفهم دو همسایهٔ زنده‌ات هم‌جناح هستند یا نه.",
  "در شب اول تعداد نگهبانان زنده را بشنو.",
  "شب سوم جناح هدف را بفهم.",
  "در شب سوم به هدف زره بده.",
  "در شب سوم اگر هدف سایه باشد او را بزن.",
  "از شب دوم از نفر زندهٔ قبلی خودت محافظت کن.",
];
const dark = [
  "در شب فرد استعلام جناحت روشن است.",
  "در شب دوم یک سپر شخصی داری.",
  "بازدیدت برای کلاغ‌بان پنهان است.",
  "شب سوم در برابر ضربه سپر داری.",
  "در استعلام کتابدار شیشه‌گر دیده می‌شوی.",
  "شب سوم استعلام جناحت روشن است.",
];
export const portraits = [16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10];
export const worlds = [false, true].map((t) => {
  const max = t ? 15 : 10,
    cast = t ? names : seats;
  const roles = cast.map((name, i) => {
    const evil = t ? shadow(i) : foe(i);
    return {
      name,
      id: "role" + i,
      category: evil ? "dark" : "light",
      artKey: "pic" + (t ? 22 + i : portraits[i]),
      description: t
        ? evil
          ? "سایه • با گروهت یک هدف روشن انتخاب کن. " + dark[i - 24]
          : "روشن • " + skills[i]
        : (evil ? "شبکه" : "شورا") + " • " + power[i] + " رأی تو دو برابر است.",
    };
  });
  const order = t ? roles.map((r) => r.id) : [];
  return validate({
    schemaVersion: 1,
    gameId: t ? "clocktower" : "council",
    packId: t ? "fog36" : "vote36",
    scriptId: t ? "fog36" : "vote36",
    scriptName: t ? "آخرین فانوس" : "سه کرسی",
    minPlayers: 5,
    maxPlayers: max,
    roles,
    firstNightOrder: order,
    otherNightOrder: order,
    statuses: [],
    setupTable: Object.fromEntries(
      Array.from({ length: max - 4 }, (_, j) => {
        const n = j + 5,
          d = Math.floor((n + 1) / 4);
        return [n, { light: n - d, dark: d }];
      }),
    ),
    exceptions: t
      ? "سایه‌ها هر شب با توافق یک روشن را هدف می‌گیرند. داستان‌گو اقدام‌ها را وارد می‌کند و پاسخ هر نفر را پنهانی به او می‌دهد. سپر یک شب دوام دارد. روز، رأی علنی بیش از نصف زنده‌ها یک نفر را حذف می‌کند. در برابری یا پایان روز چهارم سایه‌ها می‌برند. با حذف همهٔ سایه‌ها روشن‌ها می‌برند."
      : "هر دور یک نماینده با رأی مخفی انتخاب می‌شود. رأی به خود و انتخاب دوبارهٔ نماینده ممنوع است. همه همچنان رأی دارند. تساوی به سود نخستین صندلی در گردش از شمارهٔ دور است. تا پایان دور سوم جناح‌ها پنهان می‌مانند. شبکه با گرفتن حداقل یک کرسی می‌برد. شورا برای برد باید هر سه کرسی را بگیرد. شماره‌ها از یک و همسایگی دایره‌ای است.",
  });
});
export function council(x: State, ballots: number[][]): Partial<State> {
  const n = x.p.length,
    counts = x.p.map(() => 0);
  if (ballots.length !== n) throw Error();
  ballots.forEach(([j], i) => {
    if (!x.p[j] || i === j || x.candidates.includes(j)) throw Error();
    const turn = x.day,
      a = turn === 1,
      b = turn === 2,
      c = turn === 3;
    counts[j] +=
      1 +
      Number(
        [
          a,
          b,
          c,
          j % 2 === 0,
          b,
          c,
          j % 2 === 1,
          j === (i + 1) % n,
          j === (i + n - 1) % n,
          j < 2,
          a,
        ][x.p[i].r],
      );
  });
  const elected = counts
    .map((_, i) => (i + x.day - 1) % n)
    .find((i) => counts[i] === Math.max(...counts))!;
  const candidates = [...x.candidates, elected];
  return {
    votes: [],
    index: 0,
    candidates,
    phase: x.day === 3 ? "end" : "result",
    winner:
      x.day === 3
        ? candidates.some((i) => foe(x.p[i].r))
          ? "شبکه"
          : "شورا"
        : "",
    message:
      "نمایندهٔ منتخب • " +
      x.p[elected].name +
      " با " +
      counts[elected].toLocaleString("fa") +
      " امتیاز",
  };
}
const protect = [5, 6, 7, 8, 9, 10, 11, 16, 21, 23];
export function targets(x: State, i: number) {
  const r = x.p[i].r,
    d = x.day,
    live = x.p.flatMap((p, j) => (p.dead ? [] : [j])),
    k = live.indexOf(i);
  if (k < 0) return [];
  if (shadow(r)) return live.filter((j) => !shadow(x.p[j].r));
  if (
    [2, 18, 19].includes(r) ||
    ([7].includes(r) && d !== 1) ||
    ([10, 15, 17].includes(r) && d !== 2) ||
    ([20, 21, 22].includes(r) && d !== 3) ||
    ([0, 8, 9].includes(r) && d % 2 === 0) ||
    (r === 5 && d % 2 === 1) ||
    (r === 23 && d === 1)
  )
    return [];
  if (r === 8) return [i];
  if (r === 14 || r === 23)
    return [live[(k + (r === 14 ? 1 : -1) + live.length) % live.length]];
  return live
    .filter(
      (j) => j !== i && (r !== 11 || j % 2 === 1) && (r !== 16 || j % 2 === 0),
    )
    .concat(r === 10 ? [i] : []);
}
export function resolve(x: State, m: number[]) {
  const d = x.day,
    p = x.p,
    live = p.flatMap((a, i) => (a.dead ? [] : [i])),
    ward = new Set<number>(),
    hit = new Set<number>(),
    answers: string[] = [];
  const faction = (i: number) =>
    shadow(p[i].r) &&
    !((p[i].r === 24 && d % 2 === 1) || (p[i].r === 29 && d === 3));
  for (const i of live) {
    const r = p[i].r,
      j = m[i];
    if ((r === 25 && d === 2) || (r === 27 && d === 3)) ward.add(i);
    if (j == null || j < 0) continue;
    if (!targets(x, i).includes(j)) throw Error();
    if (protect.includes(r)) ward.add(j);
    if (shadow(r) || ([15, 22].includes(r) && shadow(p[j].r))) hit.add(j);
  }
  if (live.filter((i) => shadow(p[i].r) && m[i] >= 0).length !== 1)
    throw Error();
  for (const [k, i] of live.entries()) {
    const r = p[i].r,
      j = m[i],
      yn = (b: boolean) => (b ? "بله" : "خیر");
    let reply = "";
    if (r === 2) reply = String(live.filter((a) => shadow(p[a].r)).length);
    if (r === 19 && d === 1)
      reply = String(live.filter((a) => protect.includes(p[a].r)).length);
    if (r === 18)
      reply = yn(
        faction(live[(k + 1) % live.length]) ===
          faction(live[(k + live.length - 1) % live.length]),
      );
    if (j >= 0) {
      if ([0, 14, 20].includes(r)) reply = faction(j) ? "سایه" : "روشن";
      if (r === 1) reply = yn(m[j] === i);
      if (r === 3) reply = yn(hit.has(j));
      if (r === 4) reply = yn(ward.has(j));
      if (r === 12)
        reply = String(live.filter((a) => m[a] === j && p[a].r !== 26).length);
      if (r === 13) reply = yn(m[j] >= 0);
      if (r === 17) reply = names[p[j].r === 28 ? 4 : p[j].r];
    }
    if (reply) answers.push(p[i].name + " • " + reply);
  }
  return { answers, dead: [...hit].filter((j) => !ward.has(j)) };
}
export function finishFog(x: State, dead: number[]): Partial<State> {
  const p = x.p.map((a, i) => ({ ...a, dead: a.dead || dead.includes(i) })),
    live = p.filter((a) => !a.dead),
    n = live.filter((a) => shadow(a.r)).length,
    day = x.phase === "day";
  const winner = !n
    ? "روشن‌ها"
    : n * 2 >= live.length || (day && x.day >= 4)
      ? "سایه‌ها"
      : "";
  return {
    p,
    day: x.day + Number(day && !winner),
    winner,
    phase: winner ? "end" : day ? "night" : "day",
    message: dead.length
      ? "حذف • " + dead.map((i) => p[i].name).join("، ")
      : "بدون حذف",
    deadline: 0,
    left: x.duration,
  };
}
