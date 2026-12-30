import { shuffle, type Player } from "./engine.ts";
export const tb =
  "رخت‌شوی|کتابدار|کارآگاه|آشپز|همدل|فالگیر|مرده‌شور|راهب|کلاغ‌بان|باکره|شکارچی|سرباز|شهردار|پیشخدمت|مست|گوشه‌نشین|قدیس|مسموم‌کننده|جاسوس|زن سرخ‌پوش|بارون|ایمپ".split(
    "|",
  );
export const help = [
  "شب اول یک نقش شهروند و دو نفر را می‌شناسی. یکی از آن دو این نقش را دارد.",
  "شب اول یک بیگانه را بین دو نفر می‌شناسی یا می‌فهمی بیگانه‌ای نیست.",
  "شب اول نام یک مینیون و دو مظنون را می‌فهمی.",
  "شب اول تعداد جفت‌های شر کنار هم را می‌فهمی.",
  "هر شب تعداد همسایگان زندهٔ شر خود را می‌فهمی.",
  "هر شب دو نفر را بررسی کن. آیا شیطان بین آن‌هاست؟ یک خوب هم مثبت دیده می‌شود.",
  "از شب دوم نقش کسی را که روز قبل با اعدام مرد می‌فهمی.",
  "از شب دوم شخص دیگری را از شیطان محافظت کن.",
  "اگر شب کشته شدی نقش یک نفر را بپرس.",
  "اولین بار که نامزد می‌شوی اگر نامزدکننده شهروند باشد فوراً اعدام می‌شود.",
  "یک بار در روز و در حضور همه به یک نفر شلیک کن. فقط شیطان می‌میرد.",
  "از حملهٔ شیطان در امانی.",
  "در سه نفر پایانی بدون اعدام خوب‌ها می‌برند. حمله به تو ممکن است منحرف شود.",
  "هر شب ارباب دیگری انتخاب کن. فقط همراه او رأی بده.",
  "کارت یک شهروند را می‌بینی اما قدرت واقعی نداری.",
  "ممکن است حتی در مرگ شر تشخیص داده شوی.",
  "اعدام تو باعث شکست خوب‌ها می‌شود.",
  "هر شب قدرت یک نفر را تا غروب فردا مختل کن.",
  "هر شب دفتر را ببین. ممکن است خوب تشخیص داده شوی.",
  "اگر پیش از مرگ شیطان حداقل پنج نفر زنده باشند می‌توانی جانشین شوی.",
  "دو بیگانه جای دو شهروند را می‌گیرند.",
  "از شب دوم یک نفر را بکش. با مرگ خودت می‌توانی شیطان را به مینیون منتقل کنی.",
];
export const kind = (r: number) =>
  r < 13 ? "شهروند" : r < 17 ? "بیگانه" : r < 21 ? "مینیون" : "شیطان";
export function brew(n: number) {
  const take = (start: number, len: number) =>
    shuffle(Array.from({ length: len }, (_, j) => start + j));
  const m = Math.max(1, Math.floor((n - 4) / 3)),
    evil = take(17, 4).slice(0, m),
    o = (n < 7 ? n - 5 : (n - 7) % 3) + (evil.includes(20) ? 2 : 0),
    town = take(0, 13),
    num = n - 1 - m - o;
  const roles = shuffle([
    ...town.slice(0, num),
    ...take(13, 4).slice(0, o),
    ...evil,
    21,
  ]);
  const mask = town[num];
  return {
    roles,
    mask,
    red: shuffle(roles.map((_, i) => i).filter((i) => roles[i] < 17))[0],
    poison: -1,
    guard: -1,
    master: -1,
    execution: -1,
    used: [] as number[],
    ballots: [] as { by: number; to: number; count: number; need: number }[],
    history: [] as string[],
    bluffs: shuffle(
      Array.from({ length: 17 }, (_, i) => i).filter(
        (i) => !roles.includes(i) && i !== mask && i !== 14,
      ),
    ).slice(0, 3),
  };
}
export type Brew = ReturnType<typeof brew>;
export const faceRole = (s: Brew, r: number) => (r === 14 ? s.mask : r);
export function block(b: Brew) {
  const max = Math.max(
    0,
    ...b.ballots.filter((v) => v.count >= v.need).map((v) => v.count),
  );
  const top = b.ballots.filter((v) => v.count === max && v.count >= v.need);
  return top.length === 1 ? top[0].to : -1;
}
export function death(
  p: Player[],
  s: Brew,
  i: number,
  method: string,
  heir = -1,
) {
  const alive = p.filter((a) => !a.dead).length,
    r = p[i].r,
    active = s.poison !== i;
  if (p[i].dead) return "";
  p[i].dead = true;
  if (method === "exec" && active && r === 16) return "شر • اعدام قدیس";
  if (r === 21) {
    const scarlet = p.findIndex(
      (a, k) => a.r === 19 && !a.dead && k !== s.poison,
    );
    const j =
      heir >= 0 && p[heir].r >= 17 && p[heir].r < 21 && !p[heir].dead
        ? heir
        : alive >= 5
          ? scarlet
          : -1;
    if (j < 0) return "خوب • مرگ شیطان";
    p[j].r = 21;
  }
  return alive <= 3 ? "شر • دو بازمانده" : "";
}
