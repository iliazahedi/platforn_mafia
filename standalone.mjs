import fs from "node:fs";
const read = (p) => fs.readFileSync(p, "utf8"),
  asset = (p) =>
    "data:" +
    (p.endsWith("png") ? "image/png" : "font/woff2") +
    ";base64," +
    fs.readFileSync("dist/" + p).toString("base64");
const file = (ext) =>
  "dist/assets/" + fs.readdirSync("dist/assets").find((x) => x.endsWith(ext));
const css = read(file(".css")).replace(
  /url\(["']?\/?([^"')]+)["']?\)/g,
  (_, p) => "url(" + asset(p) + ")",
);
const js = read(file(".js"))
  .replaceAll("/icon.png", asset("icon.png"))
  .replace(/<\/script/gi, "<\\/script");
fs.writeFileSync(
  "../Shadow-Table.html",
  '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>میز سایه</title><style>' +
    css +
    '</style><div id="root"></div><script type="module">' +
    js +
    "</script></html><!--" +
    read("public/NOTICES.txt").replaceAll("--", "–") +
    "-->",
);

fs.copyFileSync("../Shadow-Table.html", "index.html");
