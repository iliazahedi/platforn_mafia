import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  for (const i of [0]) {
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
    await page.locator("select").selectOption("15");
    const fields = page.locator(".grid input");
    await fields.first().waitFor();
    const n = await fields.count();
    assert.equal(n, 15);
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
      await pin();
      await click("ورود گرداننده");
      await click("مرحلهٔ بعد");
      await page.getByText("رأی نامزدی", { exact: true }).waitFor();
      await pin();
      await click("ورود گرداننده");
      await click("ثبت آرا");
      await page.locator("h2").getByText("شب").waitFor();
      await pin();
      await click("ورود گرداننده");
      await page.locator("select").first().waitFor();
      assert.equal(await page.locator("select").count(), 3);
      for (let j = 0; j < 3; j++)
        await page.locator("select").nth(j).selectOption("-1");
      await click("ثبت سپیده");
      await page.getByText("بدون حذف").waitFor();
      await page.reload();
      await page.getByText("گفت‌وگوی روز").waitFor();
    }
    console.log("classic OK");
    await ctx.close();
  }
  const page = await browser.newPage({
    offline: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(15000);
  await page.goto(new URL("./index.html", import.meta.url).href);
  await page.locator(".cover").nth(2).click(); await page.getByText("کارت فیزیکی",{exact:true}).click();
  const click = (s) => page.getByText(s, { exact: true }).click();
  const pin = () => page.locator("[type=password]").fill("123456");
  for (let i = 0; i < 8; i++)
    await page
      .locator(".grid input")
      .nth(i)
      .fill("seat" + i);
  await pin();
  await click("تشکیل میز");
  await page.getByText("ورود گرداننده", { exact: true }).waitFor();
  await pin();
  await click("ورود گرداننده");
  await page.locator("summary").filter({ hasText: "seat0" }).click();
  page.once("dialog", (d) => d.accept("my card"));
  await page.getByText("ثبت نقش کارت", { exact: true }).first().click();
  await page.getByText(/seat0.*my card/).waitFor();
  await click("بستن پنل محرمانه");
  assert.equal(await page.getByText(/my card/).count(), 0);
  await page.reload();
  await pin();
  await click("ورود گرداننده");
  await page.getByText(/seat0.*my card/).waitFor();
  console.log("physical OK");
} finally {
  await browser.close();
}
