# Tensora landing page

An original redesign of the public Tensora landing page, built separately from the NextSDE concepts.

## Run

```sh
npm install
npm run dev
```

Open `http://127.0.0.1:5175/`.

```sh
npm run build
npm run preview
npm test
```

The production preview uses port 5176. `npm test` expects the development server on port 5175; set `TEST_URL` to test another server. Browser checks use installed Google Chrome on macOS, or `CHROME_PATH` if supplied.

## What is preserved

- The original Tensora logo and light/dark color tokens. Phone cards extend the blue palette into a more distinct indigo-to-periwinkle gradient with a fine grid texture.
- Original marketing copy, feature descriptions, product counts, FAQ answers, and contact/legal destinations.
- All 17 product recordings in both light and dark versions, in their original WebM and MP4 encodings, with original posters.
- Original playback rate, video proportions, and looping behavior.

The page uses these recordings directly. They are not recreated, cropped, retimed, or upscaled. The layout supports 4K viewports; the source recordings retain their native resolution.

`original/index.html` is the downloaded source page. `original/asset-manifest.json` records the source URL and SHA-256 of each of the 105 downloaded media/brand files. `scripts/download-assets.py` can download them again; `scripts/extract-content.py` extracts editorial copy into `content.json`.

## Design and behavior

The typography uses the same local Inter font files as the NextSDE “LEARN IT. BUILD IT. LAND IT.” page, with weight 800 for the headline. Descriptions are larger, with the original concise wording preserved.

Every feature has its own visible section or card, on desktop and mobile. All 17 demos and all eight FAQ answers appear in the normal page flow: no tabs, carousels, collapsed answers, or clicks are needed to get information.

The complete phone cards use a four-stop gradient (`#2434a8` → `#4e44d4` → `#7878f4` → `#b6b9ff`) with a fine 3px grid covering the whole surface. The grid uses 0.35px lines at 7% opacity. There are no separate blue strips behind the phones. Both themes keep these colored cards; the videos themselves use their original light/dark recordings.

Cards have slightly rounded 6px corners. On first entering the viewport, each card slides up over 600ms, followed by its phone dropping into place with a soft bounce. The sequence plays once per visit, respects reduced motion, and settles immediately when animations are paused or a card receives keyboard focus.

Each demo retains optional pause/play and enlarged-view controls; offscreen videos pause and only visible video sources load. Reduced-motion visitors get static posters until they choose to play. These controls do not hide any feature or explanation.

Theme switching loads the original matching light/dark recordings and remembers the choice locally. All assets are served locally, and no analytics script is included.

## Early access

The original page has an empty `SIGNUP_ENDPOINT`. This version validates email addresses but does **not** pretend to save them. Until a service is connected, it offers a clearly labeled email request to `contactus@tensora.fit`. Clicking that link opens the user's email app; it does not send automatically.

To connect an existing signup service, copy `.env.example` to `.env.local` and set `VITE_SIGNUP_ENDPOINT`. The service must accept `POST` with JSON `{ "email": "you@example.com" }` and return a successful HTTP status only when accepted. Rebuild after changing the variable. No database or mailing-list service is provisioned.

## Validation

The smoke test checks that every original copy block is visible without clicking, all 17 feature demos remain visible at every breakpoint, and all eight FAQ answers are expanded in the page. It also checks the full gradient/grid cards, Inter 800 headline, every archived asset's hash, responsive overflow, logo and video proportions, original media playback, both themes, pause/reduced-motion behavior, enlarged demos, mobile navigation, and form validation. It runs axe accessibility checks and writes screenshots and a report into `artifacts/`.

Form-service success and failure paths are tested against intercepted local requests. The tests do not submit email addresses to a live service.
