import { z } from "zod";
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,60}$/),
  s = z.string().min(1).max(500),
  n = z.int().min(5).max(15);
export const pack = z.strictObject({
  schemaVersion: z.literal(1),
  packId: id,
  gameId: z.enum(["clocktower", "council"]),
  scriptId: id,
  scriptName: s,
  minPlayers: n,
  maxPlayers: n,
  setupTable: z.record(z.string(), z.record(id, z.int().min(0).max(15))),
  roles: z
    .array(
      z.strictObject({ id, name: s, category: id, description: s, artKey: id }),
    )
    .max(150),
  firstNightOrder: z.array(id),
  otherNightOrder: z.array(id),
  statuses: z.array(s),
  exceptions: z.string(),
});
export type Pack = z.infer<typeof pack>;
export function validate(data: unknown) {
  const a = pack.parse(data),
    ids = a.roles.map((r) => r.id);
  if (a.maxPlayers < a.minPlayers || new Set(ids).size !== ids.length)
    throw Error();
  for (const list of [a.firstNightOrder, a.otherNightOrder])
    if (
      list.some((x) => !ids.includes(x)) ||
      new Set(list).size !== list.length
    )
      throw Error();
  for (let i = a.minPlayers; i <= a.maxPlayers; i++) {
    const row = a.setupTable[i];
    if (
      Object.values(row).reduce((x, y) => x + y, 0) !== i ||
      Object.entries(row).some(
        ([k, v]) => a.roles.filter((r) => r.category === k).length < v,
      )
    )
      throw Error();
  }
  return a;
}
