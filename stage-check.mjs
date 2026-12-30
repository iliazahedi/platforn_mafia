import fs from "node:fs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
fs.mkdirSync("../../work", { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    offline: true,
  });
  const errors = [],
    seen = new Set();
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 120));
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(14000);
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") console.log(e.text().slice(0, 200));
  });
  for (const g of [0, 1, 2]) {
    await p.goto(new URL("./index.html", import.meta.url).href);
    await p.locator(".cover").nth(g).click();
    await p.locator(".teaser").click();if(g)await p.getByText("کارت فیزیکی",{exact:true}).click();
    for (const selector of g
      ? [".ensemble", ".gallery:not(.ensemble)"]
      : [".gallery"]) {
      const root = p.locator(selector);
      await root.locator("summary").click();
      const list = root.locator("button");
      for (let k = 0; k < (await list.count()); k++) {
        await list.nth(k).click();
        const canvas = root.locator("canvas");
        await canvas.scrollIntoViewIfNeeded();
        const n = Number(await canvas.getAttribute("data-actor"));
        if (seen.has(n)) continue;
        const hash = () =>
          canvas.evaluate((c) => c.toDataURL("image/jpeg", 0.25));
        await p.waitForFunction(
          (n) =>
            document.querySelector('canvas[data-actor="' + n + '"]')?.dataset
              .render === "3d",
          n,
        );
        await p.waitForFunction(
          (n) =>
            document.querySelector('canvas[data-actor="' + n + '"]')?.dataset
              .identity === "ready",
          n,
        );
        await p.waitForFunction(
          (n) =>
            Number(
              document.querySelector('canvas[data-actor="' + n + '"]').dataset
                .frame,
            ) < 690,
          n,
        );
        const shot = await canvas.evaluate(
          (c) => c.toDataURL("image/png").split(",")[1],
        );
        fs.writeFileSync(
          "../../work/face" + n + ".png",
          Buffer.from(shot, "base64"),
        );
        const first = await hash();
        await p.waitForTimeout(320);
        assert.notEqual(first === (await hash()), true, "no motion " + n);
        seen.add(n);
        if ([0, 2, 4, 13, 28, 37, 43, 51, 52, 54, 58].includes(n)) {
          await p.emulateMedia({ reducedMotion: "reduce" });
          await p.waitForTimeout(60);
          await root
            .locator(".performance")
            .screenshot({ path: "../../work/action" + n + ".png" });
          await p.emulateMedia({ reducedMotion: "no-preference" });
        }
      }
      await root.locator("summary").click();
    }
    console.log("Roles", seen.size, errors);
  }
  assert.equal(seen.size, 59);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
