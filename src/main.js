import content from "../content.json";
import { icon } from "./icons.js";

const app = document.querySelector("#app");
const root = document.documentElement;
const esc = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const names = {
  plan: "Blueprint",
  train: "Grind",
  history: "Pivot",
  physique: "Physique",
  coach: "Coach",
};
const subtitles = {
  plan: "Today’s plan",
  train: "Live logging",
  history: "History and stats",
  physique: "Muscle map",
  coach: "Programs",
};
const logo = (footer = false) =>
  `<a class="brand" href="#top" aria-label="Tensora${footer ? ", back to top" : ", home"}"><img src="/brand/tensora-logo.webp" width="362" height="120" alt="Tensora" /></a>`;
const themeName = () => (root.dataset.theme === "dark" ? "-dark" : "");

function video(clip, label, hero = false) {
  const name = clip + themeName();
  return `<video muted loop playsinline preload="${hero ? "auto" : "none"}" data-clip="${clip}" poster="/media/${name}.jpg" aria-label="${esc(label)}" width="480" height="1028">
    <source ${hero ? "src" : "data-src"}="/media/${name}.webm" type="video/webm" />
    <source ${hero ? "src" : "data-src"}="/media/${name}.mp4" type="video/mp4" />
  </video>`;
}

function media(clip, label, id, hero = false) {
  return `<figure class="demo" data-demo="${id}">
    <div class="device">${video(clip, label, hero)}</div>
    <figcaption class="demo-toolbar">
      <div class="demo-actions">
        <button class="icon-button video-toggle" type="button" aria-label="Pause ${esc(label)}" aria-pressed="false">${icon("pause")}</button>
        <button class="icon-button expand-demo" type="button" aria-label="Expand ${esc(label)}">${icon("expand")}</button>
      </div>
    </figcaption>
  </figure>`;
}

function signup(id) {
  return `<form class="signup" data-signup novalidate>
    <div class="signup-field">
      <label class="sr-only" for="email-${id}">Email address</label>
      <input id="email-${id}" name="email" type="email" autocomplete="email" placeholder="you@example.com" required aria-describedby="email-${id}-msg" />
      <button class="button button-primary" type="submit">Get early access ${icon("arrow")}</button>
    </div>
    <p class="form-message" id="email-${id}-msg" role="status" aria-live="polite"></p>
  </form>`;
}

function supportingFeatures(chapter) {
  return `<div class="supporting-features" data-count="${chapter.demos.length - 1}">
    ${chapter.demos
      .slice(1)
      .map(
        (demo, i) => `
      <article class="supporting-feature gradient-card" aria-labelledby="${chapter.id}-feature-${i + 1}">
        <div class="supporting-copy">
          <p class="eyebrow">${names[chapter.id]} / ${String(i + 2).padStart(2, "0")}</p>
          <h3 id="${chapter.id}-feature-${i + 1}">${esc(demo.title)}</h3>
        </div>
        <div class="supporting-media">
          ${media(demo.clip, demo.label, `${chapter.id}-${i + 1}`)}
        </div>
      </article>`,
      )
      .join("")}
  </div>`;
}

function chapter(c) {
  return `<section class="chapter chapter--${c.id}" id="${c.id}" aria-labelledby="${c.id}-title">
    <div class="wrap">
      <header class="chapter-heading">
        <div><p class="eyebrow">${esc(c.eyebrow)}</p><h2 id="${c.id}-title">${esc(c.title)}</h2></div>
        <p class="chapter-intro">${esc(c.description)}</p>
      </header>
      <div class="chapter-layout">
        <div class="feature-copy">
          <span class="feature-icon">${icon(c.id)}</span>
          <p class="eyebrow feature-eyebrow">${esc(c.featureEyebrow)}</p>
          <h3>${esc(c.main.title)}</h3>
          <p>${esc(c.main.description)}</p>
          <ul class="check-list">${c.main.bullets.map((b) => `<li>${icon("check")}<span>${esc(b)}</span></li>`).join("")}</ul>
        </div>
        <div class="feature-stage gradient-card">
          ${media(c.main.clip, c.main.label, `${c.id}-0`)}
        </div>
      </div>
      ${supportingFeatures(c)}
    </div>
  </section>`;
}

app.innerHTML = `
  <header class="site-header">
    <div class="header-inner wrap">
      ${logo()}
      <nav class="desktop-nav" aria-label="Main navigation">
        ${Object.entries(names)
          .map(([id, name]) => `<a href="#${id}">${name}</a>`)
          .join("")}
      </nav>
      <div class="header-actions">
        <button class="icon-button motion-toggle" type="button" aria-label="Pause animations" aria-pressed="false">${icon("pause")}</button>
        <button class="icon-button theme-toggle" type="button" aria-label="Switch to dark mode" aria-pressed="false">${icon("moon")}</button>
        <a class="button button-small button-primary header-cta" href="#get">Get early access ${icon("diagonal")}</a>
        <button class="icon-button menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu">${icon("menu")}</button>
      </div>
    </div>
    <nav id="mobile-menu" class="mobile-menu" aria-label="Mobile navigation" hidden>
      ${Object.entries(names)
        .map(([id, name]) => `<a href="#${id}">${name} ${icon("diagonal")}</a>`)
        .join("")}
      <a href="#faq">FAQ ${icon("diagonal")}</a><a href="#contact">Contact ${icon("diagonal")}</a>
      <a href="#get">Get early access ${icon("arrow")}</a>
    </nav>
  </header>
  <main id="main">
    <section class="hero wrap" id="top" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="hero-eyebrow"><span class="status-dot"></span>${esc(content.hero.eyebrow)}</p>
        <h1 id="hero-title">Train for<br />the body<br />you are<br /><span>building</span><span class="title-period" aria-hidden="true">.</span></h1>
        <p class="hero-description">${esc(content.hero.description)}</p>
        <div id="get">${signup("top")}</div>
        <a class="text-link hero-explore" href="#plan">Explore the app ${icon("down")}</a>
      </div>
      <div class="hero-stage gradient-card">
        <div class="stage-top"><span>${icon("physique")} Physique</span><span class="mono">04 / 05</span></div>
        ${media("physique-3d", "3D muscle map rotating", "hero", true)}
        <div class="stage-bottom"><span>Every set.<br /><strong>Every muscle.</strong></span><a href="#physique" aria-label="Explore the Physique muscle map">${icon("diagonal")}</a></div>
      </div>
    </section>
    <div class="wrap">
      <ul class="proof" aria-label="What is inside">
        ${[
          ["dumbbell", "3,001", "exercises"],
          ["layers", "15", "programs"],
          ["repeat", "30", "routines"],
          ["ruler", "16", "body measurements"],
        ]
          .map(([name, value, label]) => `<li><span class="proof-badge">${icon(name)}</span><span class="proof-text"><strong>${value}</strong><span>${label}</span></span></li>`)
          .join("")}
      </ul>
      <nav class="product-nav" aria-label="App features">
        <span class="product-nav-thumb" aria-hidden="true"></span>
        ${Object.entries(names)
          .map(
            ([id, name], i) =>
              `<a href="#${id}"><span class="product-nav-top"><span class="product-nav-badge badge-${id}">${icon(id)}</span><span class="mono">0${i + 1}</span></span><strong>${name}</strong><span>${subtitles[id]}</span></a>`,
          )
          .join("")}
      </nav>
    </div>
    <section class="why why-band section-space" aria-labelledby="why-title"><div class="wrap">
      <div class="why-heading"><p class="eyebrow">Why Tensora</p><h2 id="why-title">A log tells you what you lifted. <span>Tensora tells you what it built.</span></h2></div>
      <div class="comparison">
        ${content.comparison.map((column, i) => `<article class="comparison-column ${i ? "comparison-tensora blue-gradient" : ""}"><div class="comparison-content"><h3>${i ? icon("physique") : icon("minus")}${esc(column.title)}</h3><ul>${column.items.map((item) => `<li>${icon(i ? "check" : "minus")}<span>${esc(item)}</span></li>`).join("")}</ul></div></article>`).join("")}
      </div>
    </div></section>
    ${content.chapters.map(chapter).join("")}
    <section class="statement" aria-label="What Tensora is for"><div class="wrap"><span class="eyebrow">Built around your training</span><p>${esc(content.statement)}</p>${icon("diagonal")}</div></section>
    <section class="how section-space wrap" aria-labelledby="how-title">
      <header class="section-heading"><p class="eyebrow">How it works</p><h2 id="how-title">From first open to first map in three steps</h2></header>
      <div class="steps">${content.steps.map((step, i) => `<article class="step"><div class="step-top"><span>0${i + 1}</span>${icon(i === 2 ? "check" : "arrow")}</div><h3>${esc(step.title)}</h3><p>${esc(step.description)}</p></article>`).join("")}</div>
    </section>
    <section class="details-section section-space" aria-labelledby="details-title"><div class="wrap">
      <header class="section-heading"><p class="eyebrow">Also inside</p><h2 id="details-title">The details that<br />keep you logging</h2></header>
      <div class="details-grid">${content.details.map((detail, i) => `<article class="detail">${icon(["ruler", "camera", "cloud", "restore", "moon", "scale"][i])}<h3>${esc(detail.title)}</h3><p>${esc(detail.description)}</p></article>`).join("")}</div>
    </div></section>
    <section class="vision section-space wrap" id="vision" aria-labelledby="vision-title">
      <div class="vision-symbol" aria-hidden="true">${icon("globe")}<span class="orbit-ring"></span><span class="orbit-ring"></span></div>
      <div><p class="eyebrow">Our vision</p><h2 id="vision-title">${esc(content.vision.title)}</h2><p>${esc(content.vision.description)}</p></div>
    </section>
    <section class="faq-section section-space wrap" id="faq" aria-labelledby="faq-title">
      <header><p class="eyebrow">FAQ</p><h2 id="faq-title">Questions before you start</h2><a class="text-link" href="#contact">Talk to the team ${icon("diagonal")}</a></header>
      <div class="faq-list">${content.faq.map((item) => `<article class="faq-item"><h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p></article>`).join("")}</div>
    </section>
    <section class="final-cta wrap" aria-labelledby="final-title"><div class="cta-panel blue-gradient">
      <div class="cta-copy"><p class="eyebrow">Your next chapter</p><h2 id="final-title">Train for the body<br />you are building</h2><p>Join early access and be among the first to plan, log and see every muscle you train.</p>${signup("bottom")}</div>
      <div class="cta-art" aria-hidden="true"><span class="cta-circle circle-a"></span><span class="cta-circle circle-b"></span><span class="cta-circle circle-c"></span>${icon("diagonal")}</div>
    </div></section>
    <section class="contact section-space wrap" id="contact" aria-labelledby="contact-title">
      <div><p class="eyebrow">Contact us</p><h2 id="contact-title">Talk to the team<br />behind Tensora</h2><p>Questions, feedback or ideas for the app? Write to us, or follow the work on GitHub.</p></div>
      <div class="contact-links"><a href="mailto:contactus@tensora.fit">${icon("mail")}<span><small>Email</small>contactus@tensora.fit</span>${icon("diagonal")}</a><a href="https://github.com/TensoraHealthAndFitness" target="_blank" rel="noopener noreferrer" aria-label="TensoraHealthAndFitness on GitHub (opens in a new tab)">${icon("github")}<span><small>GitHub</small>Tensora<wbr />Health<wbr />And<wbr />Fitness</span>${icon("diagonal")}</a></div>
    </section>
  </main>
  <footer class="site-footer wrap">${logo(true)}<p>© 2026 Tensora, an app by Tensora</p><nav aria-label="Footer"><a href="https://tensora.fit/privacy.html">Privacy policy</a><a href="https://tensora.fit/terms.html">Terms</a><a href="#contact">Contact</a><a href="#top">Back to top ${icon("diagonal")}</a></nav></footer>
  <dialog class="demo-dialog" aria-labelledby="dialog-title"><div class="dialog-header"><h2 id="dialog-title">App demo</h2><button class="icon-button dialog-close" aria-label="Close demo" type="button">${icon("close")}</button></div><div class="dialog-media"></div></dialog>
`;

// Feature row: a blue-gradient thumb slides between items, like the app's segmented control.
// It follows hover/focus as a preview, and otherwise sits on the feature section in view.
{
  const nav = document.querySelector(".product-nav");
  const thumb = nav.querySelector(".product-nav-thumb");
  const items = [...nav.querySelectorAll("a")];
  let active = items[0];
  let shown = null;
  const moveTo = (item) => {
    if (item === shown && thumb.style.width) return;
    shown = item;
    items.forEach((a) => a.classList.toggle("is-selected", a === item));
    thumb.style.width = `${item.offsetWidth}px`;
    thumb.style.height = `${item.offsetHeight}px`;
    thumb.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`;
  };
  const setActive = (item) => {
    if (active) active.removeAttribute("aria-current");
    active = item;
    active.setAttribute("aria-current", "true");
    if (!nav.matches(":hover") && !nav.contains(document.activeElement)) moveTo(active);
  };
  items.forEach((a) => {
    a.addEventListener("mouseenter", () => moveTo(a));
    a.addEventListener("focus", () => moveTo(a));
    a.addEventListener("click", () => setActive(a));
  });
  nav.addEventListener("mouseleave", () => moveTo(active));
  nav.addEventListener("focusout", (e) => {
    if (!nav.contains(e.relatedTarget)) moveTo(active);
  });
  // Re-measure without animating when the layout changes (resize, font load, breakpoint).
  const remeasure = () => {
    thumb.classList.add("no-slide");
    const target = shown ?? active;
    shown = null;
    moveTo(target);
    requestAnimationFrame(() => requestAnimationFrame(() => thumb.classList.remove("no-slide")));
  };
  new ResizeObserver(remeasure).observe(nav);
  document.fonts?.ready.then(remeasure);
  // The feature section crossing the middle of the screen becomes the selected item.
  const byId = new Map(items.map((a) => [a.hash.slice(1), a]));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && byId.has(e.target.id)) setActive(byId.get(e.target.id));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  byId.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });
  setActive(active);
}

// Original recordings, at their original playback rate. Only visible demos load.
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let motionPaused = reducedMotion.matches;
let modalOpen = false;
const videos = [...document.querySelectorAll("main video")];
const userPaused = new WeakSet();
let manuallyPlaying = new WeakSet();
const visibleVideos = new Set();
const motionButton = document.querySelector(".motion-toggle");
const dialog = document.querySelector(".demo-dialog");

// Each card arrives first; its phone then drops into place once per visit.
const cardEntrances = new Map();
function settleCard(card) {
  cardEntrances.get(card)?.forEach((animation) => animation.cancel());
  cardEntrances.delete(card);
}

function revealCard(card) {
  if (motionPaused || reducedMotion.matches || document.hidden) return;
  const slide = card.animate(
    [
      { opacity: 0, transform: "translateY(64px) scale(0.98)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  );
  const drop = card.querySelector(".device").animate(
    [
      {
        offset: 0,
        opacity: 0,
        transform: "translateY(-150px) scale(1.025)",
        easing: "ease-in",
      },
      {
        offset: 0.15,
        opacity: 1,
        transform: "translateY(-135px) scale(1.02)",
        easing: "cubic-bezier(0.45, 0, 0.85, 0.55)",
      },
      {
        offset: 0.66,
        opacity: 1,
        transform: "translateY(9px) scale(0.995)",
        easing: "ease-out",
      },
      {
        offset: 0.83,
        opacity: 1,
        transform: "translateY(-5px)",
        easing: "ease-in-out",
      },
      { offset: 1, opacity: 1, transform: "none" },
    ],
    { delay: 600, duration: 720, fill: "backwards" },
  );
  const controls = card
    .querySelector(".demo-toolbar")
    .animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: 1180,
      duration: 200,
      fill: "backwards",
    });
  cardEntrances.set(card, [slide, drop, controls]);
  controls.addEventListener("finish", () => settleCard(card), { once: true });
}

const cardObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      cardObserver.unobserve(target);
      revealCard(target);
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll(".gradient-card").forEach((card) => {
  cardObserver.observe(card);
  // Keyboard users can access controls immediately, even during the entrance.
  card.addEventListener("focusin", () => settleCard(card));
});

function loadVideo(v) {
  if (!v.querySelector("source[data-src]")) return;
  v.querySelectorAll("source[data-src]").forEach((source) => {
    source.src = source.dataset.src;
    delete source.dataset.src;
  });
  v.load();
}

function syncVideoButton(v) {
  const button = v.closest(".demo")?.querySelector(".video-toggle");
  if (!button) return;
  button.innerHTML = icon(v.paused ? "play" : "pause");
  button.setAttribute(
    "aria-label",
    `${v.paused ? "Play" : "Pause"} ${v.getAttribute("aria-label")}`,
  );
  button.setAttribute("aria-pressed", String(v.paused));
}

function playVisible() {
  videos.forEach((v) => {
    const shouldPlay =
      visibleVideos.has(v) &&
      !v.closest("[hidden]") &&
      (!motionPaused || manuallyPlaying.has(v)) &&
      !modalOpen &&
      !document.hidden &&
      !userPaused.has(v);
    if (shouldPlay) {
      loadVideo(v);
      v.play().catch(() => syncVideoButton(v));
    } else v.pause();
    syncVideoButton(v);
  });
}

const videoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visibleVideos.add(target);
      else visibleVideos.delete(target);
    });
    playVisible();
  },
  { threshold: 0.25 },
);

videos.forEach((v) => {
  videoObserver.observe(v);
  ["play", "pause"].forEach((event) =>
    v.addEventListener(event, () => syncVideoButton(v)),
  );
});

function syncMotion() {
  motionButton.innerHTML = icon(motionPaused ? "play" : "pause");
  motionButton.setAttribute(
    "aria-label",
    motionPaused ? "Resume animations" : "Pause animations",
  );
  motionButton.setAttribute("aria-pressed", String(motionPaused));
  root.dataset.motion = motionPaused ? "paused" : "playing";
  if (motionPaused) [...cardEntrances.keys()].forEach(settleCard);
  playVisible();
}
motionButton.addEventListener("click", () => {
  motionPaused = !motionPaused;
  manuallyPlaying = new WeakSet();
  syncMotion();
});
reducedMotion.addEventListener("change", (event) => {
  motionPaused = event.matches;
  manuallyPlaying = new WeakSet();
  syncMotion();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) [...cardEntrances.keys()].forEach(settleCard);
  playVisible();
});
syncMotion();

document.querySelectorAll(".video-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const v = button.closest(".demo").querySelector("video");
    if (v.paused) {
      userPaused.delete(v);
      manuallyPlaying.add(v);
      loadVideo(v);
      v.play().catch(() => syncVideoButton(v));
    } else {
      manuallyPlaying.delete(v);
      userPaused.add(v);
      v.pause();
    }
    syncVideoButton(v);
  });
});

// Match the page's theme with the site's separate, unmodified dark recordings.
const themeButton = document.querySelector(".theme-toggle");
function setTheme(dark, save = false) {
  root.dataset.theme = dark ? "dark" : "light";
  themeButton.setAttribute(
    "aria-label",
    dark ? "Switch to light mode" : "Switch to dark mode",
  );
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.innerHTML = icon(dark ? "sun" : "moon");
  document.querySelector('meta[name="theme-color"]').content = dark
    ? "#181818"
    : "#f5f7f9";
  videos.forEach((v) => {
    const name = v.dataset.clip + (dark ? "-dark" : "");
    if (v.poster.endsWith(`/${name}.jpg`)) return;
    v.poster = `/media/${name}.jpg`;
    v.querySelectorAll("source").forEach((source) => {
      const extension = source.type === "video/webm" ? "webm" : "mp4";
      if (source.dataset.src)
        source.dataset.src = `/media/${name}.${extension}`;
      else source.src = `/media/${name}.${extension}`;
    });
    v.load();
  });
  if (save) {
    try {
      localStorage.setItem("tensora-theme", dark ? "dark" : "light");
    } catch {}
  }
  playVisible();
}
themeButton.addEventListener("click", () =>
  setTheme(root.dataset.theme !== "dark", true),
);
setTheme(root.dataset.theme === "dark");

// Enlarged views preserve the complete app screen and native controls.
document.querySelectorAll(".expand-demo").forEach((button) => {
  button.addEventListener("click", () => {
    const sourceVideo = button.closest(".demo").querySelector("video");
    const enlarged = sourceVideo.cloneNode(true);
    enlarged.controls = true;
    enlarged.preload = "auto";
    enlarged.muted = true;
    enlarged.removeAttribute("width");
    enlarged.removeAttribute("height");
    document.querySelector("#dialog-title").textContent =
      sourceVideo.getAttribute("aria-label");
    document.querySelector(".dialog-media").replaceChildren(enlarged);
    const time = sourceVideo.currentTime;
    enlarged.addEventListener(
      "loadedmetadata",
      () => {
        if (time < enlarged.duration) enlarged.currentTime = time;
      },
      { once: true },
    );
    modalOpen = true;
    playVisible();
    dialog.showModal();
    document.body.classList.add("dialog-open");
    loadVideo(enlarged);
    if (!motionPaused) enlarged.play().catch(() => {});
  });
});
document
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  dialog.querySelector("video")?.pause();
  document.querySelector(".dialog-media").replaceChildren();
  document.body.classList.remove("dialog-open");
  modalOpen = false;
  playVisible();
});

// Compact navigation keeps native anchors and keyboard focus intact.
const menuButton = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");
function setMenu(open) {
  mobileMenu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuButton.innerHTML = icon(open ? "close" : "menu");
}
menuButton.addEventListener("click", () => setMenu(mobileMenu.hidden));
mobileMenu
  .querySelectorAll("a")
  .forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !mobileMenu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!e.composedPath().includes(document.querySelector(".site-header")))
    setMenu(false);
});
matchMedia("(min-width: 1120px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});

const chapters = [...document.querySelectorAll(".chapter")];
const sectionObserver = new IntersectionObserver(
  () => {
    const active = chapters.find((section) => {
      const bounds = section.getBoundingClientRect();
      return (
        bounds.top <= innerHeight * 0.35 && bounds.bottom > innerHeight * 0.35
      );
    });
    document.querySelectorAll(".desktop-nav a").forEach((a) => {
      if (active && a.hash === `#${active.id}`)
        a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  },
  { rootMargin: "-34% 0px -65% 0px" },
);
chapters.forEach((section) => sectionObserver.observe(section));

// The source site has no signup endpoint. Never claim an address was saved without one.
const signupEndpoint = import.meta.env.VITE_SIGNUP_ENDPOINT?.trim();
document.querySelectorAll("[data-signup]").forEach((form) => {
  const input = form.querySelector("input");
  const message = form.querySelector(".form-message");
  const button = form.querySelector("button");
  const say = (text, error = false) => {
    message.textContent = text;
    message.classList.toggle("is-error", error);
  };
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") !== "true" || input.validity.valid) {
      input.removeAttribute("aria-invalid");
      say("");
    }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = input.value.trim();
    if (
      !email ||
      !input.validity.valid ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
    ) {
      input.setAttribute("aria-invalid", "true");
      say(
        email
          ? "That email address looks incomplete. Check it and try again."
          : "Enter your email address to join early access.",
        true,
      );
      input.focus();
      return;
    }
    input.removeAttribute("aria-invalid");
    if (!signupEndpoint) {
      say("Online signup is not available yet. ");
      const link = document.createElement("a");
      link.href = `mailto:contactus@tensora.fit?subject=${encodeURIComponent("Tensora early access")}&body=${encodeURIComponent(`I would like to join Tensora early access.\nEmail: ${email}`)}`;
      link.textContent = "Request early access by email";
      message.append(link);
      return;
    }
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    say("Saving your address…");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(signupEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Signup failed");
      form.reset();
      say(`Thanks. We will email ${email} when early access opens.`);
    } catch {
      say(
        "We could not save your address. Check your connection and try again.",
        true,
      );
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
});
