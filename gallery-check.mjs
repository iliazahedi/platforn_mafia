import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    offline: true,
  });
  p.setDefaultTimeout(4000);
  const all = new Set();
  for (let g = 0; g < 3; g++) {
    await p.goto(new URL("./index.html", import.meta.url).href);
    await p.locator(".cover").nth(g).click();
    await p.locator(".teaser .scene svg").waitFor();
    if(g)await p.getByText("کارت فیزیکی",{exact:true}).click();else await p.locator(".teaser").click();
    await p.locator(".gallery:not(.ensemble) summary").click();
    const b = p.locator(".gallery:not(.ensemble) button");
    for (let j = 0; j < (await b.count()); j++) {
      await b.nth(j).click();
      assert(
        await p
          .locator(".gallery:not(.ensemble) .portrait svg")
          .evaluate((e) => e.getAnimations({ subtree: true }).length > 0),
      );
      all.add(
        await p
          .locator(".gallery:not(.ensemble) .face")
          .evaluate((e) => e.className+getComputedStyle(e).backgroundPosition),
      );
      if (j === 2 && !g)
        await p.locator(".gallery").screenshot({ path: "../portrait.png" });
    }
    if (g) {
      await p.locator(".ensemble summary").click();
      const list = p.locator(".ensemble button");
      for (let k = 0; k < (await list.count()); k++) {
        await list.nth(k).click();
        assert(
          await p
            .locator(".ensemble svg")
            .first()
            .evaluate((e) => e.getAnimations({ subtree: true }).length > 0),
        );
        if (k === 5 && g === 2)
          await p.locator(".ensemble").screenshot({ path: "../tower.png" });
      }

      await p.getByText(/سناریوی پنج‌نفره/).click();
      assert.equal(await p.locator(".grid input").count(), 5);
    }
  }
  assert.equal(all.size, 23);
  console.log("PASS", all.size);
} finally {
  await browser.close();
}
