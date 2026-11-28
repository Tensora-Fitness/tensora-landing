import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const baseURL = process.env.TEST_URL || "http://127.0.0.1:5175";
await mkdir("artifacts", { recursive: true });

try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(baseURL, { waitUntil: "domcontentloaded" });
    const card = page.locator(".hero-stage");
    await card.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await page.waitForFunction(
      () =>
        document.querySelector(".hero-stage").getAnimations({ subtree: true })
          .length > 0,
    );
    await card.evaluate((el) => {
      el.getAnimations({ subtree: true }).forEach((animation) => {
        animation.pause();
        animation.currentTime = 180;
      });
    });
    assert.equal(
      await card
        .locator(".device")
        .evaluate((el) => getComputedStyle(el).opacity),
      "0",
      "The phone must wait for the card to arrive",
    );
    assert.ok(
      await card.evaluate((el) => Number(getComputedStyle(el).opacity) > 0),
      "The card should already be sliding into view",
    );
    await page.screenshot({ path: `artifacts/entrance-${width}-card.png` });

    await card.evaluate((el) => {
      el.getAnimations({ subtree: true }).forEach((animation) => {
        animation.currentTime = 820;
      });
    });
    assert.equal(
      await card.evaluate((el) => getComputedStyle(el).transform),
      "none",
      "The card should settle before the phone lands",
    );
    assert.ok(
      await card.locator(".device").evaluate((el) => {
        const style = getComputedStyle(el);
        return (
          Number(style.opacity) === 1 && new DOMMatrix(style.transform).m42 < 0
        );
      }),
      "The phone should be falling from above the card",
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "The entrance should not add horizontal scrolling",
    );
    await page.screenshot({ path: `artifacts/entrance-${width}-phone.png` });
    await card.evaluate((el) => {
      el.getAnimations({ subtree: true }).forEach((animation) =>
        animation.play(),
      );
    });
    await page.waitForFunction(
      () =>
        document.querySelector(".hero-stage").getAnimations({ subtree: true })
          .length === 0,
    );
    assert.equal(
      await card
        .locator(".device")
        .evaluate((el) => getComputedStyle(el).opacity),
      "1",
    );
    assert.equal(await page.locator(".demo-type").count(), 0);
    await page.waitForFunction(
      () => !document.querySelector(".hero-stage video").paused,
    );
    const before = await card.locator("video").evaluate((el) => el.currentTime);
    await page.waitForTimeout(250);
    assert.notEqual(
      await card.locator("video").evaluate((el) => el.currentTime),
      before,
      "Original recordings should keep playing after the entrance",
    );

    await page
      .locator("#plan .feature-stage")
      .evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    await page.waitForFunction(
      () =>
        document.querySelector("#plan .feature-stage").getAnimations({
          subtree: true,
        }).length > 0,
    );
    await page.locator(".motion-toggle").click();
    assert.equal(
      await page
        .locator(".gradient-card")
        .evaluateAll(
          (cards) =>
            cards.flatMap((el) => el.getAnimations({ subtree: true })).length,
        ),
      0,
      "Global pause must settle entrances immediately",
    );
    await page.locator(".motion-toggle").click();
    await card.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await page.waitForTimeout(150);
    assert.equal(
      await card.evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
      "Returning to a card must not replay its entrance",
    );
    assert.deepEqual(errors, []);
    await page.close();
  }

  const reduced = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  await reduced.goto(baseURL, { waitUntil: "networkidle" });
  assert.ok(
    await reduced
      .locator(".gradient-card")
      .evaluateAll((cards) =>
        cards.every(
          (el) =>
            el.getAnimations({ subtree: true }).length === 0 &&
            getComputedStyle(el.querySelector(".device")).opacity === "1",
        ),
      ),
    "Reduced motion must show cards and phones immediately",
  );
  console.log(
    "Card-first entrance, phone drop, playback, pause, reduced motion, and mobile overflow passed.",
  );
} finally {
  await browser.close();
}
