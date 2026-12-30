import { writeFileSync } from "node:fs";
import { z } from "zod";
import { pack } from "./pack.ts";
const ids = ["a", "b", "c", "d", "e"];
const d = {
  schemaVersion: 1,
  gameId: "clocktower",
  packId: "test",
  scriptId: "test",
  scriptName: "رنگ‌ها (آزمایشی)",
  minPlayers: 5,
  maxPlayers: 5,
  setupTable: { 5: { test: 5 } },
  roles: ids.map((id, i) => ({
    id,
    name: ["لاجوردی", "سبز", "زرد", "صورتی", "قرمز"][i],
    category: "test",
    description: "رنگ خود را به خاطر بسپار.",
    artKey: "test",
  })),
  firstNightOrder: ids,
  otherNightOrder: ids.toReversed(),
  statuses: ["آماده"],
  exceptions: "فقط برای تمرین",
};
for (const [file, x] of [
  ["sample", d],
  ["pack.schema", z.toJSONSchema(pack)],
])
  writeFileSync(file + ".json", JSON.stringify(x, null, 2));
