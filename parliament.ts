import { shuffle } from "./engine.ts";
export const parties = ["لیبرال", "فاشیست", "هیتلر"];
export function government(n: number) {
  const f = Math.floor((n - 3) / 2);
  return {
    roles: shuffle([
      2,
      ...Array<number>(f).fill(1),
      ...Array<number>(n - f - 1).fill(0),
    ]),
    pres: shuffle(Array.from({ length: n }, (_, i) => i))[0],
    ch: -1,
    back: -1,
    previous: [-1, -1],
    dead: [] as number[],
    checked: [] as number[],
    stage: "nom",
    votes: [] as number[],
    deck: shuffle([...Array<number>(6).fill(0), ...Array<number>(11).fill(1)]),
    bin: [] as number[],
    hand: [] as number[],
    track: [0, 0],
    fails: 0,
    round: 1,
    history: [] as string[],
    win: "",
    target: -1,
  };
}
export type Gov = ReturnType<typeof government>;
export function living(s: Gov) {
  return s.roles.map((_, i) => i).filter((i) => !s.dead.includes(i));
}
export function eligible(s: Gov) {
  const a = living(s);
  return a.filter(
    (i) =>
      i !== s.pres &&
      i !== s.previous[1] &&
      (a.length <= 5 || i !== s.previous[0]),
  );
}
export function proceed(src: Gov, j: number, names: string[]) {
  const s = structuredClone(src),
    a = living(s),
    n = names.length;
  const record = (m: string) =>
    s.history.unshift(s.round.toLocaleString("fa") + " · " + m);
  function refill() {
    if (s.deck.length < 3) {
      s.deck = shuffle([...s.deck, ...s.bin]);
      s.bin = [];
    }
  }
  function next(special = -1) {
    let base = s.back < 0 ? s.pres : s.back;
    s.back = special >= 0 ? s.pres : -1;
    do base = (base + 1) % n;
    while (s.dead.includes(base));
    s.pres = special < 0 ? base : special;
    s.stage = "nom";
    s.ch = -1;
    s.round++;
    s.votes = [];
    refill();
  }
  function enact(k: number, chaos = false) {
    s.track[k]++;
    s.fails = 0;
    record((chaos ? "آشوب • " : "تصویب • ") + parties[k]);
    refill();
    if (s.track[k] === 5 + k) {
      s.win = parties[k] + "‌ها با تصویب سیاست‌ها";
      return;
    }
    if (chaos) {
      s.previous = [-1, -1];
      next();
      return;
    }
    const power = (
      n < 7
        ? ["", "", "peek", "kill", "kill"]
        : n < 9
          ? ["", "inspect", "special", "kill", "kill"]
          : ["inspect", "inspect", "special", "kill", "kill"]
    )[s.track[1] - 1];
    if (k && power) s.stage = power;
    else next();
  }
  function fail() {
    if (++s.fails === 3) enact(s.deck.shift()!, true);
    else next();
  }
  switch (s.stage) {
    case "nom":
      if (!eligible(s).includes(j)) throw Error();
      s.ch = j;
      s.stage = "vote";
      break;
    case "vote":
      s.votes.push(j);
      if (s.votes.length === a.length) {
        s.stage = "result";
        record(
          names[s.pres] +
            " و " +
            names[s.ch] +
            " • " +
            a.map((v, i) => names[v] + (s.votes[i] ? " +" : " −")).join("، "),
        );
      }
      break;
    case "result":
      if (s.votes.filter(Boolean).length <= a.length / 2) fail();
      else if (s.track[1] >= 3 && s.roles[s.ch] === 2)
        s.win = "فاشیست‌ها با انتخاب هیتلر";
      else {
        s.previous = [s.pres, s.ch];
        s.hand = s.deck.splice(0, 3);
        s.stage = "discard";
      }
      break;
    case "discard":
      s.bin.push(...s.hand.splice(j, 1));
      s.stage = "law";
      break;
    case "law":
    case "forced":
      if (j === -1 && s.stage === "law" && s.track[1] === 5) {
        s.stage = "veto";
        break;
      }
      {
        const k = s.hand.splice(j, 1)[0];
        s.bin.push(...s.hand);
        s.hand = [];
        enact(k);
      }
      break;
    case "veto":
      if (j) {
        s.bin.push(...s.hand);
        s.hand = [];
        record("وتو پذیرفته شد");
        refill();
        fail();
      } else s.stage = "forced";
      break;
    case "inspect":
      s.checked.push(j);
      s.target = j;
      s.stage = "party";
      record("بررسی عضویت " + names[j]);
      break;
    case "special":
      record("انتخابات ویژه • " + names[j]);
      next(j);
      break;
    case "kill":
      s.dead.push(j);
      record("حذف " + names[j]);
      if (s.roles[j] === 2) s.win = "لیبرال‌ها با حذف هیتلر";
      else next();
      break;
    case "party":
    case "peek":
      next();
  }
  return s;
}
