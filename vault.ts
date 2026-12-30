import { classicDeck } from "./engine.ts";
import { get, update } from "idb-keyval";
import { z } from "zod";
import { pack, validate } from "./pack.ts";
const num = z.int().nonnegative(),
  ids = z.array(num);
export const schema = z.object({
  version: z.literal(1),
  house: z.string().optional(),
  book: z.string().optional(),
  id: z.string(),
  g: num.max(2),
  classic: z.boolean().optional(),
  physical: z.boolean().optional(),
  data: pack.optional(),
  p: z
    .array(
      z.object({
        name: z.string(),
        r: num,
        dead: z.boolean(),
        note: z.string(),
        card: z.string().optional(),
        ghost: z.boolean(),
      }),
    )
    .min(5)
    .max(15),
  pin: z.string(),
  salt: z.string(),
  phase: z.enum([
    "prepare",
    "deal",
    "intro",
    "day",
    "nom",
    "def",
    "final",
    "night",
    "vote",
    "result",
    "end",
  ]),
  day: num,
  index: num,
  spent: ids,
  candidates: ids,
  votes: z.array(ids),
  message: z.string(),
  winner: z.string(),
  duration: num,
  deadline: num,
  left: num,
  log: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      seq: num,
      patch: z.record(z.string(), z.unknown()),
    }),
  ),
});
export type State = z.infer<typeof schema>;
export const read = () => get<State>("table");
export async function save(
  old: State | undefined,
  next: State | undefined,
  label: string,
) {
  if (next) {
    const { log, ...fields } = next;
    const patch = Object.fromEntries(
      Object.entries(fields).filter(
        ([k, v]) =>
          JSON.stringify(old?.[k as keyof State]) !== JSON.stringify(v),
      ),
    );
    next.log = [
      ...log,
      { id: crypto.randomUUID(), seq: log.length + 1, label, patch },
    ];
  }
  await update<State | undefined>("table", (x) => {
    if (x?.id !== old?.id || x?.log.length !== old?.log.length) throw Error();
    return next;
  });
}
const enc = new TextEncoder();
export const salt = () => crypto.randomUUID();
export async function hash(pass: string, s: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(pass),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: enc.encode(s),
        iterations: 600000,
      },
      key,
      256,
    ),
  );
}
async function aes(pass: string, s: string) {
  return crypto.subtle.importKey("raw", await hash(pass, s), "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}
export async function backup(x: State, pass: string) {
  const s = salt(),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const buf = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await aes(pass, s),
    enc.encode(JSON.stringify(x)),
  );
  return new Blob([s, iv, buf]);
}
export async function restore(buf: ArrayBuffer, pass: string) {
  if (buf.byteLength > 8000000) throw Error();
  const decode = (b: ArrayBuffer) => new TextDecoder().decode(b);
  const x = schema.parse(
    JSON.parse(
      decode(
        await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: buf.slice(36, 48) },
          await aes(pass, decode(buf.slice(0, 36))),
          buf.slice(48),
        ),
      ),
    ),
  );
  if (x.data) validate(x.data);
  if (x.house || x.book) {
    const s = JSON.parse(x.house || x.book!);
    if (
      x.data ||
      (x.house && x.book) ||
      s.roles.length !== x.p.length ||
      (x.house && (x.g !== 1 || x.p.length > 10)) ||
      (x.book && x.g !== 2) ||
      x.p.some((a) => a.r > (x.house ? 2 : 21)) ||
      x.index >= x.p.length ||
      !["deal", "day", "night", "end"].includes(x.phase)
    )
      throw Error();
    return x;
  }
  if (
    x.p.some((p) => p.r >= (x.data?.roles.length ?? x.p.length)) ||
    (x.g === 2 &&
      !x.data &&
      (!x.physical || !["night", "day", "end"].includes(x.phase))) ||
    (x.g === 0 &&
      (x.p.length < 8 ||
        (x.classic
          ? classicDeck(x.p.length).sort().join() !==
            x.p
              .map((a) => a.r)
              .sort()
              .join()
          : new Set(x.p.map((a) => a.r)).size !== x.p.length))) ||
    x.index >= x.p.length
  )
    throw Error();
  return x;
}
