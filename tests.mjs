import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dawn, tally, options, shuffle, outcome } from "./engine.ts";
import { validate } from "./pack.ts";
import { backup, restore } from "./vault.ts";
const p = Array.from({ length: 8 }, (_, r) => ({
  name: String(r),
  r,
  dead: false,
  note: "",
  ghost: true,
}));
const night = (...a) => dawn(p, [], a);
test("shuffle", () => {
  for (let i = 0; i < 100; i++)
    assert.deepEqual(
      shuffle(p).sort((a, b) => a.r - b.r),
      p,
    );
});
test("double protection and masked boss", () => {
  const r = night(4, 0, 4, 0, 0);
  assert.deepEqual(r.dead, []);
  assert.equal(r.result, "منفی");
  assert.deepEqual(r.spent, [1, 4]);
});
test("suicide overrides protection", () =>
  assert.deepEqual(night(4, -1, 4, -1, 5).dead, [4]));
test("simultaneous deaths", () =>
  assert.deepEqual(night(4, -1, -1, 1, 1).dead, [4, 1]));
test("spent powers", () => {
  for (const [i, j] of [
    [1, 0],
    [2, 2],
    [4, 1],
  ])
    assert(!options(p, [i], i).includes(j));
});
test("illegal target", () => assert.throws(() => night(1, -1, -1, -1, -1)));
test("dead actor", () =>
  assert.deepEqual(
    options(
      p.map((a) => ({ ...a, dead: a.r === 2 })),
      [],
      2,
    ),
    [],
  ));
test("threshold", () => {
  const v = [[], [0], [0], [0], [0]];
  assert.deepEqual(tally(p, v), [0]);
  assert.deepEqual(tally(p, v, [0]), []);
  assert.deepEqual(tally(p, [...v, [0]], [0]), [0]);
});
test("self and duplicate", () => {
  assert.throws(() => tally(p, [[0]]));
  assert.throws(() => tally(p, [[1, 1]]));
});
test("winners", () => {
  assert.equal(outcome([]), "مساوی");
  assert.equal(outcome(p.slice(0, 4)), "مافیا");
  assert.equal(outcome(p.slice(2)), "شهر");
  assert.equal(outcome(p), "");
});
const data = JSON.parse(readFileSync("sample.json"));
test("pack", () => assert.deepEqual(validate(data), data));
test("invalid packs", () => {
  for (const patch of [
    { firstNightOrder: ["missing"] },
    { roles: [...data.roles, data.roles[0]] },
    { setupTable: { 5: { test: 4 } } },
  ])
    assert.throws(() => validate({ ...data, ...patch }));
});
test("backup round trip, wrong pass and modified file", async () => {
  const x = {
    version: 1,
    id: "a",
    g: 0,
    p,
    pin: "1",
    salt: "s",
    phase: "deal",
    day: 1,
    index: 0,
    spent: [],
    candidates: [],
    votes: [],
    message: "",
    winner: "",
    duration: 60,
    deadline: 0,
    left: 60,
    log: [],
  };
  const b = await (await backup(x, "long passphrase")).arrayBuffer();
  assert.deepEqual(await restore(b, "long passphrase"), x);
  await assert.rejects(restore(b, "wrong"));
  new Uint8Array(b)[70] ^= 1;
  await assert.rejects(restore(b, "long passphrase"));
});
import { worlds, targets, resolve, council, finishFog } from "./world.ts";
const table = (a, day = 1) => ({
  p: a.map((r, i) => ({ r, name: String(i), dead: false })),
  day,
  phase: "night",
  candidates: [],
});
for (const w of worlds)
  for (let n = 5; n <= w.maxPlayers; n++)
    test(w.packId + " " + n, () => {
      const row = w.setupTable[n];
      assert.equal(row.dark + row.light, n);
      for (const cat of ["dark", "light"])
        assert(w.roles.filter((r) => r.category === cat).length >= row[cat]);
    });
test("three elections", () => {
  let x = table([0, 1, 2, 4, 3]);
  for (let i = 0; i < 3; i++) {
    const ballots = x.p.map((_, j) => [
      x.p.findIndex((a, k) => k !== j && !x.candidates.includes(k)),
    ]);
    Object.assign(x, council(x, ballots));
    x.day++;
  }
  assert.equal(new Set(x.candidates).size, 3);
  assert.equal(x.phase, "end");
  assert.equal(x.winner, "شورا");
});
test("all night roles and targets", () => {
  for (let d = 1; d <= 4; d++)
    for (let r = 0; r < 30; r++) {
      const x = table([r, 1, 3, 6, 24], d);
      const m = [];
      m[4] = 1;
      if (r < 24) m[0] = targets(x, 0)[0] ?? -1;
      assert(Array.isArray(resolve(x, m).answers));
    }
});
test("ward and attack", () =>
  assert.deepEqual(
    resolve(table([1, 6, 3, 4, 24]), [-1, 0, -1, -1, 0]).dead,
    [],
  ));
test("fog end", () => {
  const x = table([1, 6, 3, 4, 24], 4);
  x.phase = "day";
  assert.equal(finishFog(x, []).winner, "سایه‌ها");
  assert.equal(finishFog(x, [4]).winner, "روشن‌ها");
});

const large = Array.from({ length: 15 }, (_, r) => ({ ...p[0], r }));
const act = (v) =>
  dawn(
    large,
    [],
    Array.from({ length: 12 }, (_, i) => v[i] ?? -1),
  );
for (let n = 8; n <= 15; n++)
  test("mafia " + n, () => {
    const group = large.slice(0, n);
    assert.equal(outcome(group), "");
    assert.equal(
      options(group, [], 0).length,
      n - (n < 10 ? 2 : n < 13 ? 3 : 4),
    );
    assert.deepEqual(dawn(group, [], Array(n - 3).fill(-1)).dead, []);
  });
test("intercept", () => assert.deepEqual(act({ 0: 3, 5: 3 }).dead, [8]));
test("forgery", () => {
  assert.equal(act({ 3: 9 }).result, "مثبت");
  assert.equal(act({ 3: 9, 6: 9 }).result, "منفی");
});
test("report and watch", () =>
  assert.deepEqual(act({ 0: 3, 2: 3, 7: 2, 8: 3 }).intel, [
    "خبرنگار • اقدام داشت",
    "شب‌گرد • ۲ اقدام دیگر",
  ]));
test("armor sabotage antidote", () => {
  assert.deepEqual(act({ 0: 2, 11: 2 }).dead, []);
  assert.deepEqual(act({ 0: 2, 9: 2, 11: 2 }).dead, [2]);
  assert.deepEqual(act({ 0: 2, 9: 2, 10: 2 }).dead, []);
});
test("expanded win and shot", () => {
  assert.equal(
    outcome(large.filter((a) => [9, 12, 5, 6].includes(a.r))),
    "مافیا",
  );
  assert.deepEqual(act({ 4: 12 }).dead, [12]);
});
test("one shot consumption", () => {
  const used = act({ 5: 4, 6: 9, 9: 2, 10: 3, 11: 6 }).spent;
  assert.deepEqual(used, [5, 6, 9, 10, 11]);
  for (const idx of used) assert.deepEqual(options(large, used, idx), []);
});

import { classicDeck, classicNight } from "./engine.ts";
for (let n = 8; n <= 15; n++)
  test("classic " + n, () => {
    const deck = classicDeck(n),
      team = deck.map((r, j) => ({ ...p[0], name: String(j), r })),
      doc = deck.indexOf(2);
    assert.equal(deck.filter((r) => r === 1).length, Math.floor(n / 3));
    assert.deepEqual(classicNight(team, [], [doc, doc, 0]).dead, []);
    assert.deepEqual(classicNight(team, [], [doc, doc, 0]).spent, [2]);
    assert.throws(() => classicNight(team, [2], [doc, doc, 0]));
    assert.equal(classicNight(team, [], [doc, -1, 0]).result, "مثبت");
    assert.deepEqual(classicNight(team, [], [doc, -1, 0]).dead, [doc]);
  });

import { government, proceed, eligible, living } from "./parliament.ts";
import { brew, block, death, faceRole } from "./brewing.ts";
for (let n = 5; n <= 10; n++)
  test("elections " + n, () => {
    let s = government(n);
    const names = s.roles.map(String),
      go = (j) => (s = proceed(s, j, names));
    assert.equal(
      s.roles.filter((r) => r === 1).length,
      Math.floor((n - 3) / 2),
    );
    for (let i = 0; i < 3; i++) {
      go(eligible(s)[0]);
      for (let k = 0; k < n; k++) go(0);
      go(0);
    }
    assert.equal(s.track[0] + s.track[1], 1);
    assert.equal(s.stage, "nom");
    for (let i = 0; i < 350 && !s.win; i++) {
      if (s.stage === "nom") go(eligible(s)[0]);
      else if (s.stage === "vote") go(1);
      else if (["kill", "inspect", "special"].includes(s.stage))
        go(living(s).find((j) => j !== s.pres && !s.checked.includes(j)));
      else go(0);
      assert.equal(
        s.track[0] + s.track[1] + s.hand.length + s.deck.length + s.bin.length,
        17,
      );
    }
    assert.ok(s.win);
  });
for (let n = 5; n <= 15; n++)
  test("Trouble Brewing " + n, () => {
    for (let j = 0; j < 100; j++) {
      let d = brew(n);
      assert.equal(d.roles.length, n);
      assert.equal(new Set(d.roles).size, n);
      assert.ok(!d.roles.includes(d.mask));
      assert.ok(d.roles[d.red] < 17);
      assert.equal(
        d.roles.filter((r) => r >= 13 && r < 17).length,
        [0, 1, 0, 1, 2, 0, 1, 2, 0, 1, 2][n - 5] +
          (d.roles.includes(20) ? 2 : 0),
      );
      assert.equal(faceRole(d, 14), d.mask);
    }
  });
test("tie and succession", () => {
  const d = brew(5);
  d.ballots = [
    { count: 3, need: 3, to: 0, by: 2 },
    { count: 3, need: 3, to: 1, by: 1 },
  ];
  assert.equal(block(d), -1);
  const people = [21, 19, 0, 1, 2].map((r) => ({ ...p[0], r }));
  assert.equal(death(people, d, 0, "exec"), "");
  assert.equal(people[1].r, 21);
  assert.match(death(people, d, 1, "exec"), /خوب/);
});
test("veto & election after third policy", () => {
  let s = government(7);
  const names = s.roles.map(String);
  s.stage = "law";
  s.track = [0, 5];
  s.hand = [0, 1];
  s.fails = 2;
  s = proceed(s, -1, names);
  assert.equal(s.stage, "veto");
  assert.equal(proceed(s, 0, names).stage, "forced");
  assert.equal(proceed(s, 1, names).fails, 0);
  s.stage = "result";
  s.votes = [1, 1, 1, 1, 0, 0, 0];
  s.ch = s.roles.indexOf(2);
  assert.match(proceed(s, 0, names).win, /هیتلر/);
});
