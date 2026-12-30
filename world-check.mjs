import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  for (const i of [1, 2]) {
    const ctx = await browser.newContext({
      viewport: { width: [390, 320, 430][i], height: 844 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(4500);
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
    await page
      .locator("button")
      .filter({ hasText: i === 1 ? /سه کرسی •/ : /آخرین فانوس •/ })
      .click();
    await page.locator("select").first().selectOption("5");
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
    {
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

      if (i === 2) {
        await pin();
        await click("ورود گرداننده");
        await page.locator(".move select").first().selectOption({ index: 1 });
        await click("ثبت سپیده");
        await page.getByText("گفت‌وگوی روز").waitFor();
        await pin();
        await click("ورود گرداننده");
        await page.getByText(/ثبت روز •/).click();
        await page.locator("h2").getByText("شب").waitFor();
      } else {
        for (let t = 0; t < 3; t++) {
          await click("انتخاب نماینده");
          for (let j = 0; j < n; j++) {
            await click("آمادهٔ رأی دادن هستم");
            await page.locator("button.primary").first().click();
          }
          if (t < 2) await click("دور بعد");
        }
        await click("نمایش نقش‌ها");
      }
    }
    console.log("PASS", i, browser.version());
    await ctx.close();
  }
} finally {
  await browser.close();
}
