import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  for (const i of [0, 1, 2]) {
    const ctx = await browser.newContext({
      viewport: { width: [390, 320, 430][i], height: 844 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(12000);
    page.on("pageerror", console.error);
    page.on("dialog", (d) => d.accept());
    const click = (s) => page.getByText(s, { exact: true }).click();
    await ctx.setOffline(true);
    await page.goto(new URL("../Shadow-Table.html", import.meta.url).href);
    await page.getByText("نسخهٔ آفلاین").waitFor();
    page.on("requestfailed", (r) => console.log(r.url(), r.failure()));
    await ctx.setOffline(true);
    await page.locator(".private").waitFor({ state: "detached" });
    await page.reload();
    await page.locator(".cover").first().waitFor();
    await page.evaluate(() => document.fonts.ready);

    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    await page.locator(".cover").nth(i).click(); if(i)await page.getByText("کارت فیزیکی",{exact:true}).click();
    if (i === 2)
      await page.locator("input[type=file]").setInputFiles("sample.json");
    const fields = page.locator(".grid input");
    await fields.first().waitFor();
    const n = await fields.count();
    for (let j = 0; j < n; j++) await fields.nth(j).fill("بازیکن " + j);
    const pin = () => page.locator("[type=password]").fill("123456");
    if (i !== 1) await pin();
    await click("تشکیل میز");
    if (i === 2) {
      await page.getByText("تأیید داستان‌گو").waitFor();
      await pin();
      await click("ورود گرداننده");
      await click("تأیید ترکیب و توزیع");
    }
    if (i !== 1) {
      for (let j = 0; j < n; j++) {
        const card = page.locator(".private");
        await card.hover();
        await page.mouse.down();
        await page.locator(".flip .portrait").waitFor();
        await page.locator(".flip canvas").waitFor();
        await page.mouse.up();
        assert.equal(await page.locator(".flip canvas").count(), 0);
        assert.equal(await page.locator(".flip").count(), 0);
        await click("دیدم، گوشی را تحویل می‌دهم");
      }
      await page.locator(".private").waitFor({ state: "detached" });
      await page.reload();
      await pin();
      await click("ورود گرداننده");
      await page.locator("summary").first().waitFor();
      await click(i === 0 ? "مرحلهٔ بعد" : "شروع روز");
      await page.getByText("گفت‌وگوی روز").waitFor();
    } else {
      await click("آغاز رأی مخفی");
      for (let j = 0; j < n; j++) {
        await click("آمادهٔ رأی دادن هستم");
        await click("موافق");
      }
      await page.getByText("موافق • ۸").waitFor();
    }
    console.log("PASS", i, browser.version());
    await ctx.close();
  }
} finally {
  await browser.close();
}
