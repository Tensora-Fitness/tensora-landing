import { icon } from "./icons.js";

// Connecting Tensora to an AI app. Kept apart from content.json, which mirrors the original page.
export const MCP_URL = "https://mcp.tensora.fit/mcp";
const INSTALL = "claude plugin install tensora@anthropic-plugin-directory";

const logo = (id, size = 32) =>
  `<img src="/brand/ai-${id}.svg" width="${size}" height="${size}" alt="" />`;
const copy = (value, label) =>
  `<span class="ai-copy"><code>${value}</code><button class="icon-button" type="button" data-copy="${value}" aria-label="Copy ${label}">${icon("copy")}</button></span>`;
const pushDay = [
  ["Barbell Bench Press", "4 × 8"],
  ["Dumbbell Incline Bench Press", "3 × 10"],
  ["Dumbbell Seated Lateral Raise", "4 × 15"],
  ["Cable Triceps Pushdown", "3 × 12"],
  ["Cable Overhead Extension", "3 × 12"],
];

const chat = (question, tool, answer) => `<div class="ai-window">
    <div class="ai-window-bar">${logo("claude", 22)}<span>Claude</span></div>
    <div class="ai-window-body">
      <p class="ai-question" data-line>${question}</p>
      <p class="ai-tool" data-line><img src="/brand/tensora-icon-t-64.png" width="20" height="20" alt="" />${tool}</p>
      <div class="ai-answer" data-line>${answer}</div>
    </div>
    <div class="ai-reply" aria-hidden="true">${icon("plus")}Reply</div>
  </div>`;

const cards = [
  {
    title: "Ask about your training",
    text: "Get answers from the sets you logged, not general advice.",
    demo: chat(
      "How has my bench press progressed over the last 8 weeks?",
      "Checked Tensora",
      "<p>Your barbell bench rose steadily from <strong>70 kg to 87.5 kg</strong>. Estimated one-rep max: 88.7 to 110.8 kg, <strong>up 25%</strong>.</p>",
    ),
  },
  {
    title: "Create routines and programs",
    text: "Describe the workout you want. It is saved in your app, ready to start or edit.",
    demo: chat(
      "Create a 45 minute push day routine in Tensora",
      "Created a routine in Tensora",
      `<p>Saved <strong>Push Day 45</strong>:</p><ul>${pushDay.map(([name, sets]) => `<li><span>${name}</span><span>${sets}</span></li>`).join("")}</ul>`,
    ),
  },
  {
    title: "Use it in Claude Code",
    text: "Install the plugin with one line and keep your gym log in the terminal.",
    demo: `<div class="ai-window ai-terminal">
    <div class="ai-window-bar"><i></i><i></i><i></i><span>claude</span></div>
    <div class="ai-window-body">
      <p data-line><b class="ai-ok">$</b> claude plugin install tensora@<wbr />anthropic-plugin-directory</p>
      <p data-line><b>&gt;</b> /mcp</p>
      <p data-line><b class="ai-ok">✓</b> tensora connected</p>
      <p data-line><b>&gt;</b> How has my bench press progressed?</p>
      <p data-line><b class="ai-ok">●</b> From <strong>70 kg</strong> to <strong>87.5 kg</strong> in 8 weeks</p>
      <p data-line><b>&gt;</b> Create a 45 minute push day routine</p>
      <p data-line><b class="ai-ok">●</b> Saved <strong>Push Day 45</strong>, 5 exercises</p>
    </div>
  </div>`,
  },
];

const setup = [
  {
    logos: ["claude"],
    title: "Claude",
    text: "Open Plugins, search for Tensora, then connect and sign in.",
  },
  {
    logos: ["claude"],
    title: "Claude Code",
    text: "Run this line, then type /mcp, choose tensora and sign in.",
    copy: copy(INSTALL, "the install command"),
  },
  {
    logos: ["chatgpt", "gemini"],
    title: "ChatGPT, Gemini and other AI apps",
    text: "If your app accepts custom MCP servers, add this address and sign in.",
    copy: copy(MCP_URL, "the Tensora MCP address"),
  },
];

export const aiFaq = {
  question: "Can I use Tensora with Claude, ChatGPT or Gemini?",
  answer:
    "Yes, with Tensora Pro. Claude has a Tensora plugin. Other AI apps can connect if they accept custom MCP servers. You choose what each app may do: read your training, or also create and edit routines and programs. It cannot delete anything or change your logged workouts.",
};

export const aiSection = () => `<section class="chapter chapter--ai" id="ai" aria-labelledby="ai-title">
    <div class="wrap">
      <header class="chapter-heading">
        <div><p class="eyebrow">Connect your AI</p><h2 id="ai-title">Your AI can read your gym log</h2></div>
        <p class="chapter-intro">Connect Tensora to the AI app you already use. Ask how your lifts are going, or have it build your next workout.</p>
      </header>
      <div class="ai-cards">
        ${cards.map((card, i) => `<article class="ai-card" aria-labelledby="ai-card-${i}"><div class="ai-stage">${card.demo}</div><h3 id="ai-card-${i}">${card.title}</h3><p>${card.text}</p></article>`).join("")}
      </div>
      <div class="ai-setup">
        ${setup.map((item) => `<article class="ai-setup-item"><div class="ai-logos">${item.logos.map((id) => logo(id, 40)).join("")}</div><h3>${item.title}</h3><p>${item.text}</p>${item.copy ?? ""}</article>`).join("")}
      </div>
      <p class="ai-note">Needs Tensora Pro. Conversations are recreated and shortened, with demo data. See <a href="/privacy.html#ai-apps">what an AI app can read and change</a> or <a href="/support.html#ai-apps">get setup help</a>. Claude, ChatGPT and Gemini are trademarks of their owners, who do not endorse Tensora.</p>
      <p class="sr-only" role="status" data-copy-status></p>
    </div>
  </section>`;

export function initAi() {
  const status = document.querySelector("[data-copy-status]");
  document.querySelectorAll("[data-copy]").forEach((button) => {
    let timer;
    button.addEventListener("click", async () => {
      let done = true;
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
      } catch {
        // Clipboard blocked: select the text so it can be copied by hand.
        done = false;
        getSelection().selectAllChildren(button.previousElementSibling);
      }
      status.textContent = done ? "Copied" : "Text selected. Copy it with your keyboard.";
      button.innerHTML = icon(done ? "check" : "copy");
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.innerHTML = icon("copy");
        status.textContent = "";
      }, 2000);
    });
  });

  // Each conversation plays line by line, once. Without motion it is simply there.
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (document.documentElement.dataset.motion === "paused") return;
        target.querySelectorAll("[data-line]").forEach((line, i) =>
          line.animate(
            [
              { opacity: 0, transform: "translateY(16px)" },
              { opacity: 1, transform: "none" },
            ],
            { delay: 150 + i * 350, duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
          ),
        );
      }),
    { threshold: 0.35 },
  );
  document.querySelectorAll(".ai-window").forEach((el) => observer.observe(el));
}
