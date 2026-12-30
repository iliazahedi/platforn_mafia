import { readdirSync, writeFileSync } from "node:fs";
const assets = [
  "/",
  ...readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((x) => x.isFile())
    .map((x) =>
      ("/" + x.parentPath.slice(5) + "/" + x.name)
        .replaceAll("\\", "/")
        .replace("//", "/"),
    ),
];
writeFileSync(
  "dist/sw.js",
  `const key='shadow-${Date.now()}',files=${JSON.stringify(assets)}
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('shadow-')&&k!==key)await caches.delete(k);await clients.claim()})())
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(async c=>await c.match(e.request,{ignoreVary:true})||fetch(e.request)))}
self.onmessage=e=>e.waitUntil(caches.open(key).then(async c=>{if(e.data==='retry')await c.addAll(files);e.source.postMessage((await Promise.all(files.map(f=>c.match(f)))).every(Boolean))}))`,
);
