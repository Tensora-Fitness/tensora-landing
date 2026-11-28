import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { createServer } from "vite";

const baseURL = process.env.TEST_URL || "http://127.0.0.1:5175";
const output = process.env.TEST_OUTPUT || "artifacts";
await mkdir(output, { recursive: true });
const report = {
  assets: 0,
  copyBlocks: 0,
  viewports: [],
  demos: [],
  checks: [],
};
const manifest = JSON.parse(
  await readFile("original/asset-manifest.json", "utf8"),
);
for (const asset of manifest) {
  const bytes = await readFile(`public/${asset.path}`);
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    asset.sha256,
    `Original asset changed: ${asset.path}`,
  );
}
report.assets = manifest.length;
const originalHTML = await readFile("original/index.html", "utf8");
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
let fixtureServer;
const errors = [];

function monitor(page) {
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && !response.url().includes("__signup-test"))
      errors.push(`${response.status()} ${response.url()}`);
  });
}

async function scrollTo(page, selector) {
  await page
    .locator(selector)
    .evaluate((element) =>
      element.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await page.waitForTimeout(160);
}

async function assertVideo(page, selector) {
  await scrollTo(page, selector);
  await page.waitForFunction(
    (selector) => {
      const video = document.querySelector(selector);
      return (
        video && video.readyState >= 2 && video.videoWidth > 0 && !video.paused
      );
    },
    selector,
    { timeout: 12000 },
  );
  const before = await page.locator(selector).evaluate((v) => v.currentTime);
  await page.waitForTimeout(220);
  const result = await page.locator(selector).evaluate((v) => {
    const r = v.getBoundingClientRect();
    const p = v.parentElement.getBoundingClientRect();
    return {
      clip: v.dataset.clip,
      source: v.currentSrc,
      time: v.currentTime,
      width: v.videoWidth,
      height: v.videoHeight,
      rate: v.playbackRate,
      objectFit: getComputedStyle(v).objectFit,
      ratioError: Math.abs(r.width / r.height - v.videoWidth / v.videoHeight),
      contained:
        r.left >= p.left - 1 &&
        r.right <= p.right + 1 &&
        r.top >= p.top - 1 &&
        r.bottom <= p.bottom + 1,
      error: v.error?.message || null,
    };
  });
  assert.notEqual(result.time, before, `Video did not advance: ${selector}`);
  assert.equal(result.rate, 1, `Playback rate changed: ${selector}`);
  assert.equal(result.objectFit, "contain", `Video is cropped: ${selector}`);
  assert.ok(
    result.ratioError < 0.002,
    `Video proportions changed: ${selector}`,
  );
  assert.ok(result.contained, `Video escapes its device frame: ${selector}`);
  assert.equal(result.error, null, `Video error: ${selector}`);
  return result;
}

async function checkOverflow(page, label) {
  const result = await page.evaluate(() => {
    const offenders = [
      ...document.querySelectorAll("main *, .site-header, .site-footer"),
    ]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 &&
          (r.left < -1 || r.right > innerWidth + 1) &&
          !el.closest(".hero-stage, .cta-art") &&
          getComputedStyle(el).position !== "absolute"
        );
      })
      .map((el) => `${el.tagName}.${el.className}`.slice(0, 100));
    return {
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      offenders,
    };
  });
  assert.ok(
    result.scrollWidth <= result.width + 1,
    `${label}: page overflow ${JSON.stringify(result)}`,
  );
  assert.deepEqual(result.offenders, [], `${label}: clipped content`);
}

async function axe(page, label) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  await writeFile(
    `${output}/axe-${label}.json`,
    JSON.stringify(results.violations, null, 2),
  );
  assert.deepEqual(
    results.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.target),
    })),
    [],
    `Accessibility issues: ${label}`,
  );
}

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  monitor(page);
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: "html { scroll-behavior: auto !important; }",
  });
  await page.evaluate(() => document.fonts.ready);

  // Compare actual page content to the independently downloaded HTML.
  const copy = await page.evaluate((originalHTML) => {
    const original = new DOMParser().parseFromString(originalHTML, "text/html");
    const text = (element) => {
      const clone = element.cloneNode(true);
      clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
      clone.querySelectorAll("svg, script, style").forEach((el) => el.remove());
      return clone.textContent.replace(/\s+/g, " ").trim();
    };
    const originalSelectors = [
      ".hero-copy h1",
      ".hero-copy .sub",
      ".hero-copy .pill",
      "#why-title",
      ".split h3",
      ".split li",
      ".chapter h2",
      ".chapter .lead",
      ".feat-copy h3",
      ".feat-copy .muted",
      ".ticks li",
      ".mini h4",
      ".tagline p",
      ".step h3",
      ".step p",
      ".tile h3",
      ".tile p",
      ".vision h2",
      ".vision .muted",
      ".qa summary",
      ".qa p",
      "#how-title",
      "#also-title",
      "#faq-title",
      "#final-title",
      "#contact-title",
      "#contact .section-head .muted",
    ];
    const originals = [
      ...original.querySelectorAll(originalSelectors.join(",")),
    ].map(text);
    const actual = text(document.querySelector("#app"));
    const visible = document
      .querySelector("#app")
      .innerText.replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    return {
      count: originals.length,
      missing: originals.filter((value) => !actual.includes(value)),
      hidden: originals.filter(
        (value) => !visible.includes(value.toLowerCase()),
      ),
    };
  }, originalHTML);
  assert.deepEqual(
    copy.missing,
    [],
    "Original marketing copy is missing or rewritten",
  );
  assert.deepEqual(
    copy.hidden,
    [],
    "Original information requires interaction to read",
  );
  report.copyBlocks = copy.count;
  report.checks.push("Every original copy block is visible without clicking");
  assert.equal(
    await page
      .locator('[role="tab"], details:not([open]), .chapter [hidden]')
      .count(),
    0,
  );
  const typography = await page.locator("h1").evaluate((el) => ({
    family: getComputedStyle(el).fontFamily,
    weight: getComputedStyle(el).fontWeight,
    size: parseFloat(getComputedStyle(el).fontSize),
  }));
  assert.match(typography.family, /Inter/);
  assert.equal(typography.weight, "800");
  assert.ok(typography.size >= 90);
  assert.ok(
    await page
      .locator(".hero-description")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 20),
  );
  const gradientCards = await page
    .locator(".gradient-card")
    .evaluateAll((cards) =>
      cards.map((card) => ({
        background: getComputedStyle(card).backgroundImage,
        grid: getComputedStyle(card, "::after").backgroundImage,
        hasVideo: Boolean(card.querySelector("video")),
      })),
    );
  assert.equal(
    gradientCards.length,
    18,
    "Every phone needs a full gradient card",
  );
  assert.ok(
    gradientCards.every(
      (card) =>
        card.hasVideo &&
        card.background.startsWith("linear-gradient(") &&
        new Set(card.background.match(/rgb\([^)]+\)/g)).size >= 3 &&
        card.grid.includes("linear-gradient"),
    ),
  );
  assert.equal(
    await page.locator(".hero-band, .media-band").count(),
    0,
    "Inset blue strips should be replaced by full cards",
  );
  report.checks.push(
    "NextSDE Inter 800 headline, larger explanations, full gradient/grid phone cards",
  );

  const hero = ".hero-stage video";
  report.demos.push(await assertVideo(page, hero));
  assert.equal(
    await page
      .locator("main video")
      .evaluateAll((all) => all.filter((v) => v.currentSrc).length),
    1,
    "Offscreen videos should not load on initial visit",
  );
  await page.locator(".motion-toggle").click();
  assert.ok(
    await page
      .locator("main video")
      .evaluateAll((all) => all.every((v) => v.paused)),
    "Global pause did not stop all videos",
  );
  await page.locator(".motion-toggle").click();
  await page.waitForFunction(
    () => !document.querySelector(".hero-stage video").paused,
  );
  await page.locator(".hero-stage .video-toggle").click();
  assert.ok(
    await page.locator(hero).evaluate((v) => v.paused),
    "Per-demo pause failed",
  );
  await page.locator(".hero-stage .video-toggle").click();
  await page.waitForFunction(
    () => !document.querySelector(".hero-stage video").paused,
  );

  // Expanded video remains whole, plays, closes with Escape and restores focus.
  await page.locator(".hero-stage .expand-demo").click();
  await page.waitForFunction(
    () => document.querySelector("dialog video")?.readyState >= 2,
  );
  assert.equal(
    await page
      .locator("dialog video")
      .evaluate(
        (v) => v.controls && getComputedStyle(v).objectFit === "contain",
      ),
    true,
  );
  assert.ok(
    await page
      .locator("main video")
      .evaluateAll((all) => all.every((v) => v.paused)),
    "Background demos should pause behind the dialog",
  );
  await axe(page, "dialog");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog").evaluate((d) => d.open), false);
  assert.equal(
    await page
      .locator(".hero-stage .expand-demo")
      .evaluate((b) => document.activeElement === b),
    true,
  );
  report.checks.push("Global/per-demo motion and enlarged views");

  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.locator(".theme-toggle").click();
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return {
        background: style.getPropertyValue("--bg").trim(),
        primary: style.getPropertyValue("--primary").trim(),
      };
    });
    assert.deepEqual(
      colors,
      theme === "light"
        ? { background: "#f5f7f9", primary: "#4e44d4" }
        : { background: "#181818", primary: "#8f88ff" },
    );

    const demos = await page.locator(".chapter [data-demo]").all();
    assert.equal(demos.length, 17, "A feature demo is missing");
    for (const demo of demos) {
      const id = await demo.getAttribute("data-demo");
      assert.ok(await demo.isVisible(), `${id}: demo requires interaction`);
      const selector = `[data-demo="${id}"] video`;
      const result = await assertVideo(page, selector);
      assert.ok(
        result.source.endsWith(`${theme === "dark" ? "-dark" : ""}.webm`),
        `Wrong theme source: ${selector}`,
      );
      report.demos.push({ ...result, theme });
    }
    assert.ok(
      await page.locator(hero).evaluate((v) => v.paused),
      "Offscreen hero keeps playing",
    );
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    await axe(page, `desktop-${theme}`);
    await page.screenshot({ path: `${output}/${theme}-desktop.png` });
  }
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(
    await page.locator("html").getAttribute("data-theme"),
    "dark",
    "Theme preference did not persist",
  );
  await page.locator(".theme-toggle").click();
  report.checks.push(
    "All 17 light and dark demos play at their original rate and aspect ratio",
    "Theme palettes and preference persistence",
    "All feature recordings visible without tabs or carousels",
  );

  // Both forms: invalid input stays local, valid input offers the honest fallback.
  for (const form of await page.locator("[data-signup]").all()) {
    const input = form.locator("input");
    await form.locator("button").click();
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await input.fill("incomplete@address");
    await form.locator("button").click();
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    await input.fill("preview@example.com");
    await form.locator("button").click();
    const message = await form.locator(".form-message").innerText();
    assert.match(message, /Online signup is not available yet/);
    assert.doesNotMatch(message, /Thanks|saved|We will email/);
    assert.match(
      await form.locator(".form-message a").getAttribute("href"),
      /^mailto:contactus@tensora\.fit/,
    );
    await input.fill("");
  }
  const answers = await page.locator(".faq-item p").all();
  assert.equal(answers.length, 8);
  for (const answer of answers) assert.ok(await answer.isVisible());
  report.checks.push(
    "Honest unconfigured signup fallback and email validation",
    "All eight FAQ answers visible without clicking",
  );

  for (const viewport of [
    { name: "small-mobile", width: 320, height: 740 },
    { name: "mobile", width: 390, height: 844 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "laptop", width: 1024, height: 900 },
    { name: "desktop", width: 1440, height: 1000 },
    { name: "4k", width: 3840, height: 2160 },
  ]) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(240);
    await checkOverflow(page, viewport.name);
    const logo = await page
      .locator(".site-header .brand img")
      .evaluate((img) => ({
        loaded: img.complete && img.naturalWidth > 0,
        error: Math.abs(
          img.getBoundingClientRect().width /
            img.getBoundingClientRect().height -
            img.naturalWidth / img.naturalHeight,
        ),
      }));
    assert.ok(
      logo.loaded && logo.error < 0.002,
      `${viewport.name}: logo distorted`,
    );
    const videoBoxes = await page.locator("main video").evaluateAll((all) =>
      all
        .filter((v) => v.getBoundingClientRect().width > 0)
        .map((v) => {
          const r = v.getBoundingClientRect();
          return {
            clip: v.dataset.clip,
            fit: getComputedStyle(v).objectFit,
            ratio: r.width / r.height,
          };
        }),
    );
    assert.ok(
      videoBoxes.length === 18 &&
        videoBoxes.every(
          (v) => v.fit === "contain" && Math.abs(v.ratio - 480 / 1028) < 0.002,
        ),
      `${viewport.name}: distorted media`,
    );
    await page.screenshot({ path: `${output}/${viewport.name}-hero.png` });
    if (viewport.name === "mobile") {
      await page.locator(".menu-toggle").click();
      assert.equal(
        await page.locator(".menu-toggle").getAttribute("aria-expanded"),
        "true",
      );
      await page.keyboard.press("Escape");
      assert.equal(
        await page.locator(".menu-toggle").getAttribute("aria-expanded"),
        "false",
      );
      await page.locator(".menu-toggle").click();
      await page.locator("#mobile-menu a[href='#physique']").click();
      assert.ok(await page.locator("#mobile-menu").isHidden());
      assert.equal(new URL(page.url()).hash, "#physique");
      assert.equal(
        await page
          .locator('[role="tab"], details:not([open]), .chapter [hidden]')
          .count(),
        0,
      );
      await assertVideo(page, '[data-demo="history-4"] video');
      await axe(page, "mobile-light");
      await page.locator(".theme-toggle").click();
      await axe(page, "mobile-dark");
      await checkOverflow(page, "mobile-dark");
      await page.locator(".theme-toggle").click();
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await page.screenshot({
        path: `${output}/mobile-full.png`,
        fullPage: true,
      });
    }
    report.viewports.push({
      ...viewport,
      overflow: false,
      mediaContained: true,
    });
  }
  report.checks.push(
    "320–3840px responsive layouts and uncropped media",
    "Mobile menu and all 17 features visible in the page flow",
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: `${output}/desktop-full.png`, fullPage: true });
  await context.close();

  // Reduced motion must prevent autoplay, while keeping manual playback available.
  const reduced = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const reducedPage = await reduced.newPage();
  monitor(reducedPage);
  await reducedPage.goto(baseURL, { waitUntil: "networkidle" });
  await scrollTo(reducedPage, ".hero-stage");
  assert.ok(
    await reducedPage
      .locator("main video")
      .evaluateAll((all) => all.every((v) => v.paused)),
  );
  assert.equal(
    await reducedPage.locator(".motion-toggle").getAttribute("aria-label"),
    "Resume animations",
  );
  await reducedPage.locator(".hero-stage .video-toggle").click();
  await reducedPage.waitForFunction(
    () => !document.querySelector(".hero-stage video").paused,
  );
  await reducedPage.locator(".hero-stage .expand-demo").click();
  assert.ok(
    await reducedPage.locator("dialog video").evaluate((v) => v.paused),
  );
  await reducedPage.keyboard.press("Escape");
  await reduced.close();
  report.checks.push("Reduced-motion default and deliberate manual playback");

  // A local fixture injects a service endpoint; every POST is intercepted, never sent.
  fixtureServer = await createServer({
    configFile: false,
    server: { host: "127.0.0.1", port: 0 },
    define: {
      "import.meta.env.VITE_SIGNUP_ENDPOINT": JSON.stringify("/__signup-test"),
    },
  });
  await fixtureServer.listen();
  const address = fixtureServer.httpServer.address();
  const formPage = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  monitor(formPage);
  let signupStatus = 503;
  const submissions = [];
  await formPage.route("**/__signup-test", async (route) => {
    submissions.push(route.request().postDataJSON());
    await route.fulfill({
      status: signupStatus,
      contentType: "application/json",
      body: "{}",
    });
  });
  await formPage.goto(`http://127.0.0.1:${address.port}`, {
    waitUntil: "networkidle",
  });
  await formPage.locator("#email-top").fill("fixture@example.com");
  await formPage.locator("#get button").click();
  await formPage.waitForFunction(() =>
    document
      .querySelector("#email-top-msg")
      .textContent.includes("could not save"),
  );
  assert.equal(
    await formPage.locator("#email-top").inputValue(),
    "fixture@example.com",
  );
  signupStatus = 201;
  await formPage.locator("#get button").click();
  await formPage.waitForFunction(() =>
    document.querySelector("#email-top-msg").textContent.includes("Thanks."),
  );
  assert.equal(await formPage.locator("#email-top").inputValue(), "");
  assert.deepEqual(submissions, [
    { email: "fixture@example.com" },
    { email: "fixture@example.com" },
  ]);
  await formPage.close();
  report.checks.push(
    "Configured signup error/success paths with intercepted local requests",
  );

  assert.deepEqual(errors, [], "Browser or network errors");
  report.checks.push(
    "No browser errors or missing resources",
    "Axe WCAG A/AA: desktop light/dark, mobile light/dark, modal",
  );
  report.status = "passed";
  await writeFile(
    `${output}/test-report.json`,
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify(
      {
        status: report.status,
        originalAssets: report.assets,
        originalCopyBlocks: report.copyBlocks,
        demoChecks: report.demos.length,
        viewports: report.viewports.map((v) => v.name),
        checks: report.checks,
      },
      null,
      2,
    ),
  );
} catch (error) {
  report.status = "failed";
  report.error = error.stack;
  report.browserErrors = errors;
  await writeFile(
    `${output}/test-report.json`,
    JSON.stringify(report, null, 2),
  );
  throw error;
} finally {
  await fixtureServer?.close();
  await browser.close();
}
