import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  for (const g of [1, 2]) {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(7500);
    p.on("pageerror", console.error);
    p.on("dialog", (d) => d.accept());
    const click = (s) => p.getByText(s, { exact: true }).click();
    await p.goto(
      new URL(
        g === 1 ? "./index.html" : "../Shadow-Table.html",
        import.meta.url,
      ).href,
    );
    await p.locator(".cover").nth(g).click();
    await p.locator("select").first().selectOption("5");
    for (let i = 0; i < 5; i++)
      await p
        .locator(".grid input")
        .nth(i)
        .fill("Seat" + i);
    const pin = async () => {
      await p.getByText("ورود گرداننده", { exact: true }).waitFor();
      await p.locator("[type=password]").fill("123456");
      await click("ورود گرداننده");
    };
    if (g === 2) await p.locator("[type=password]").fill("123456");
    await click("تشکیل میز");
    for (let i = 0; i < 5; i++) {
      await p.locator(".private").hover();
      await p.mouse.down();
      await p.locator(".flip b").waitFor();
      await p.mouse.up();
      await click("دیدم، گوشی را تحویل می‌دهم");
    }
    if (g === 1) {
      await p.locator(".board article button").first().click();
      for (let i = 0; i < 5; i++) {
        await click("مشاهدهٔ محرمانه");
        await click("Ja · موافق");
      }
      await click("ادامه");
      for (let i = 0; i < 2; i++) {
        await click("مشاهدهٔ محرمانه");
        await p.locator(".board article button").first().click();
      }
      await p.getByText("نامزد صدراعظمی را انتخاب کنید").waitFor();
      await p.reload();
      await p.getByText("نامزد صدراعظمی را انتخاب کنید").waitFor();
    } else {
      await pin();
      await click("اعلام صبح");
      await pin();
      await p.locator(".board summary").first().click();
      const imp = (await p.locator(".ledger b").allTextContents()).findIndex(
        (n) => n.includes("ایمپ"),
      );
      await p.locator(".board summary").first().click();
      await p.getByLabel("نامزدکننده", { exact: true }).selectOption("0");
      await p
        .getByLabel("نامزد اعدام", { exact: true })
        .selectOption(String(imp));
      await click("ثبت ۰ رأی");
      await p.getByText(/Seat0 ←/).waitFor();
      await click("پایان روز بدون اعدام");
      await pin();
      await p.getByLabel("هدف ایمپ").waitFor();
    }
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log("PASS", g);
    await p.close();
  }
} finally {
  await browser.close();
}
