export const roles = [
  "پدرخوانده",
  "مافیای ساده",
  "دکتر",
  "کارآگاه",
  "تک‌تیرانداز",
  "شهروند",
  "شهروند",
  "شهروند",
  "محافظ",
  "جاعل",
  "خبرنگار",
  "شب‌گرد",
  "خرابکار",
  "داروساز",
  "سروان",
];
export const hints = [
  "برای گروه هدف تعیین کن. یک مافیا را نجات بده. استعلامت منفی است.",
  "با پدرخوانده همکاری کن و پس از حذف او هدف را تعیین کن.",
  "هر شب یک نفر را نجات بده. فقط یک بار می‌توانی خودت را نجات بدهی.",
  "یک نفر را بررسی کن. پدرخوانده منفی دیده می‌شود.",
  "یک تیر داری. اگر به شهر بزنی خودت حذف می‌شوی.",
  "با گفت‌وگو و رأی مافیا را پیدا کن.",
  "با گفت‌وگو و رأی مافیا را پیدا کن.",
  "با گفت‌وگو و رأی مافیا را پیدا کن.",
  "شهر • یک بار خودت را سپر دیگری کن. اگر شلیک مافیا به او برسد، به جایش حذف می‌شوی.",
  "مافیا • یک بار استعلام یکی از اعضای زندهٔ گروهت را منفی کن.",
  "شهر • بفهم هدف امشب قدرت فردی‌اش را به کار برده یا نه. شلیک گروهی حساب نمی‌شود.",
  "شهر • تعداد اقدام‌های دیگر روی هدف را بشنو. شلیک گروهی هم حساب می‌شود.",
  "مافیا • یک بار نجات دکتر، محافظ و سروان را روی یک هدف شهر از کار بینداز.",
  "شهر • یک بار هدفی را در برابر شلیک مافیا حتی هنگام خرابکاری نجات بده.",
  "شهر • یک بار به بازیکن دیگری در برابر شلیک مافیا زره بده.",
];
export const gang = (r: number) => [0, 1, 9, 12].includes(r);
export const uniqueRoles = [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14];
export function shuffle<T>(input: T[]) {
  const a = input.slice();
  for (let i = a.length; i > 1; i--) {
    let x;
    do {
      x = crypto.getRandomValues(new Uint32Array(1))[0];
    } while (x >= 2 ** 32 - (2 ** 32 % i));
    const j = x % i;
    [a[i - 1], a[j]] = [a[j], a[i - 1]];
  }
  return a;
}
export type Player = {
  name: string;
  r: number;
  dead: boolean;
  note: string;
  ghost: boolean;
};
export function outcome(p: Player[]) {
  const live = p.filter((a) => !a.dead),
    m = live.filter((a) => gang(a.r)).length;
  return !live.length
    ? "مساوی"
    : !m
      ? "شهر"
      : 2 * m >= live.length
        ? "مافیا"
        : "";
}
const actors = [0, 0, 2, 3, 4, 8, 9, 10, 11, 12, 13, 14];
const once = [4, 5, 6, 9, 10, 11];
export function options(p: Player[], spent: number[], i: number) {
  const a = p.find((x) => !x.dead && (i === 0 ? gang(x.r) : x.r === actors[i]));
  if (!a || (once.includes(i) && spent.includes(i))) return [];
  return p.flatMap((x, j) =>
    !x.dead &&
    [
      !gang(x.r),
      gang(x.r) && (x !== a || !spent.includes(i)),
      x !== a || !spent.includes(i),
      x !== a,
      x !== a,
      x !== a,
      gang(x.r),
      x !== a,
      x !== a,
      !gang(x.r),
      true,
      x !== a,
    ][i]
      ? [j]
      : [],
  );
}
export function dawn(p: Player[], spent: number[], moves: number[]) {
  if (
    moves.length !== p.length - 3 ||
    Array.from(moves).some(
      (j, i) => j !== -1 && !options(p, spent, i).includes(j),
    )
  )
    throw Error();
  const [
    hit,
    guard,
    heal,
    check,
    shot,
    body,
    forge,
    report,
    watch,
    block,
    drug,
    armor,
  ] = moves;
  const dead = new Set<number>();
  if (
    hit >= 0 &&
    drug !== hit &&
    (block === hit || (heal !== hit && armor !== hit))
  )
    dead.add(
      body === hit && block !== hit ? p.findIndex((x) => x.r === 8) : hit,
    );
  if (shot >= 0) {
    if (!gang(p[shot].r)) dead.add(p.findIndex((x) => x.r === 4));
    else if (heal !== shot && guard !== shot) dead.add(shot);
  }
  const result =
    check < 0
      ? ""
      : gang(p[check].r) && p[check].r !== 0 && forge !== check
        ? "مثبت"
        : "منفی";
  const intel = [];
  if (result) intel.push("کارآگاه • " + result);
  if (report >= 0)
    intel.push(
      "خبرنگار • " +
        (moves.some((j, i) => i > 0 && j >= 0 && actors[i] === p[report].r)
          ? "اقدام داشت"
          : "اقدام نداشت"),
    );
  if (watch >= 0)
    intel.push(
      "شب‌گرد • " +
        moves
          .filter((j, i) => j === watch && i !== 8)
          .length.toLocaleString("fa") +
        " اقدام دیگر",
    );
  return {
    dead: [...dead],
    result,
    intel,
    spent: [
      ...spent,
      ...moves.flatMap((j, i) =>
        j >= 0 &&
        (once.includes(i) || ((i === 1 || i === 2) && p[j].r === actors[i]))
          ? [i]
          : [],
      ),
    ],
  };
}
export function tally(p: Player[], votes: number[][], final?: number[]) {
  let count = p.map(() => 0),
    n = p.filter((x) => !x.dead).length;
  votes.forEach((v, i) => {
    if ((final && v.length > 1) || new Set(v).size !== v.length) throw Error();
    for (let j of v) {
      if (
        j === i ||
        !p[j] ||
        p[j].dead ||
        p[i].dead ||
        (final && !final.includes(j))
      )
        throw Error();
      count[j]++;
    }
  });
  return count.flatMap((v, i) =>
    v >= (final ? Math.floor(n / 2) + 1 : Math.ceil(n / 2)) ? [i] : [],
  );
}

export function classicDeck(n: number) {
  if (!Number.isInteger(n) || n < 8 || n > 15) throw Error("تعداد نامعتبر");
  const m = Math.floor(n / 3);
  return Array.from({ length: n }, (_, i) =>
    i < m ? 1 : i === m ? 2 : i === m + 1 ? 3 : 5,
  );
}
export const classicActions = [0, 2, 3];
export function classicNight(p: Player[], spent: number[], moves: number[]) {
  if (moves.length !== 3) throw Error();
  const orders = Array(p.length - 3).fill(-1);
  classicActions.forEach((action, i) => (orders[action] = moves[i]));
  return dawn(p, spent, orders);
}
