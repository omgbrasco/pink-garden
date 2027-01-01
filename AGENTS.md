# Agent rails — pink-garden

You are editing a **girlfriend gift**. She is not technical. She uses an iPhone home-screen web clip, not a desktop browser.

Live: https://omgbrasco.github.io/pink-garden/
Repo: `omgbrasco/pink-garden` (GitHub Pages from **`master`**)
Local: `C:\Users\braed\src\pink-garden`

Read `docs/HANDOFF.md` before you touch code. Read `docs/REVERSING.md` before any git write.

## Non-negotiables

- Static HTML, CSS, JS only. No React, Vue, Vite, Next, Tailwind-as-a-build, no bundler.
- No backend. No accounts for her. No posting to social/X.
- No outbound LLM, ever.
- ONE exception to "no network calls" as of v25, Braedon's call: (the box itself was removed in v52; only entries still waiting on a phone are sent) the Feedback tab sends whatever she types/records to a private GitHub gist, so an idea she has mid-use reaches Braedon instead of getting lost. Nothing else in the app calls out - chat, play state, and everything else stay 100% local. Do not widen this exception to any other tab or feature without Braedon saying so again.
- No API key/token is ever committed to the repo or baked into a served file. The gist token is typed into Settings by Braedon and lives only in `localStorage` on his and her devices (see `dumpling-fb-token`). Never hardcode one.
- Sandbox: moon/sky/skins, localStorage play state, firefly mini-game, chat replies from `app.js` dictionaries.
- She must never leave the garden (no external links).
- Keep it cute, simple, safe, playful.
- Show, don't tell (v31, Braedon's call): no paragraphs in the app. Teach new things with the what's-new card, not text in Settings.
- The joke egg was removed (v18, Braedon's call). Do not add it or any other NSFW back.
- iPhone 13 first, then iPhone 16 Pro. Safe areas, `viewport-fit=cover`, home-screen capable.
- Pinch-zoom, double-tap-zoom, and page rubber-band/bounce are deliberately killed (viewport meta + CSS `overscroll-behavior` + JS `gesturestart`/multi-touch guards in `app.js`). Do not remove these; she and Braedon are the only two users and it should feel like a fixed native screen, not a webpage.
- Do not use Cursor Cloud Agents for this repo. Edit files here and push `master`.

## Art

- Customizable pieces (moon on the **pink** garden) are **their own transparent image layers**.
- Never tint with a CSS circle, blob, or mix-blend on a flattened JPEG/PNG.
- Serve WebP (or small PNG icons) from `assets/`. Keep fat PNG masters in `originals/` (not referenced by the page).
- Do not delete `originals/`.

## Folders

```
index.html styles.css app.js sw.js manifest.webmanifest
setup-feedback.html  # Braedon-only, deliberately NOT linked from the app - see docs/STATE.md
assets/      # what her iPhone loads
originals/   # PNG masters, not served
docs/        # handoff for humans and coding agents
```

`setup-feedback.html` is intentionally an orphan page - do not add a link/button to it from index.html or the ☰ menu. That was tried and explicitly rejected: the shipped app lives on her phone, and dev/setup tooling has no business being reachable from her normal navigation.

## Ship (every visible change)

1. Bump the **same** cache number together:
   - `index.html` `?v=N` on every local asset
   - `styles.css` `?v=N` on the snow and stamp pictures
   - `app.js` `const BUILD = N`
   - `sw.js` `dumpling-vN`
   - `manifest.webmanifest` `start_url` and icon `?v=N`
2. If she'd notice the change, add one `NEWS` entry at the top of `app.js`: one or more steps of two short lines, plus `show` if the last button can show it. That's the what's-new card she sees once.
3. Commit with a short why-message, open a PR, and send Braedon phone screenshots of the finished product.
4. Merge to `master` when Braedon says so (never `--force`).
5. Tell Braedon: same URL, **force-quit the home-screen icon** (swipe the app away, tap again). Safari refresh is not enough. Dock **icon art** only updates if she deletes the icon and Add-to-Home-Screen again.

Current cache as of this handoff: **v=52**. `docs/STATE.md` always has the live number.

## Before every merge: smoke test

`tests/smoke.py` runs on every pull request (GitHub Actions, `.github/workflows/smoke.yml`). **Do not merge if it fails.** Run it locally too: `python3 -m http.server 8765 &` then `python3 tests/smoke.py`. When you add a feature, add one line to it.

## Product rules that already bit us

- **Updates swap in out of sight** (v50): a new version reloads the page only while the app is hidden and nothing is half typed or recording. Do not go back to reloading on the spot; it also closed the first-visit screen.
- **No top-level `let`/`const` that startup code might touch before its line runs** (v40 crash). Startup runs near the top of `app.js`; module state declared further down must be `var` (or moved above startup).

- **No blur** (v37, Braedon's call). No `backdrop-filter` anywhere. Use more solid backgrounds for readability instead.
- **No blur at the top** (v52, Braedon's call; replaces v37's `black-translucent`): no `apple-mobile-web-app-status-bar-style` tag, plus the unpainted `#topbar` strip, which gives the bar its color. Give each garden its top color there. An icon added before v52 keeps the old bar until it is deleted and added again, which clears that phone: save a copy first (Settings).

- Home is the **lantern** garden (`dusk.webp`, skin `dusk`, v52, Braedon's call); the pink garden is kept for later and one tap away in the menu. Dumpling floats in both. New Year's (Dec 31 - Jan 6) shows in the lantern garden only; the other two keep Christmas. The night garden (`assets/skin-blue.webp`) is the opt-in dark theme. Floating Dumpling is **pink garden only**.
- Theme colors for menus, screens and boxes live in `--ui-*` variables in `styles.css`. Pink is light; the night garden overrides them with a dark "midnight pink" set (same look, dark style). Style new UI with the variables, not a hard-coded color per skin.
- `#garden` is full-bleed (`inset:0`) for **both** skins as of v24. `garden.webp` is a complete painted scene with its own sky baked in, not a foreground cutout — a short bottom-band container leaves a jarring hard seam against the flat CSS `#sky` gradient above it. Do not reintroduce a partial-height `#garden`. `moon.webp` shares `garden.webp`'s exact canvas/crop, so they must keep identical container CSS or the moon glow will drift out of alignment.
- On blue, she talks to the **painted** dumpling: face bubble (`#speech`), her line fades at the top (`#said`). No stacked chat bubbles on blue.
- Do not hide Dumpling with a "keyboard is up" class driven by `screen.height` vs `visualViewport` — Safari chrome looks like a keyboard and he vanishes.
- App icon must be **square** (512×512). A 3:2 PNG gets stretched by iOS.
- `100dvh` + a dark `body` background = black bar on 16 Pro. Fill the screen; keep chat padding inside the safe area.
- Composer is **one glass pill**. Mic lives inside it. Do not bring back a separate mic button.
- Keyboard lift (v32): `--kb` = `innerHeight - visualViewport.height`. **Do not subtract `visualViewport.offsetTop`.** iOS 26 reports it > 0 while the screen isn't actually shifted (WebKit bug 297779), which cancelled the lift and hid the "Say hi" box behind the keyboard. If iOS gives no keyboard size at all, `kbGuess` lifts to 45% of the screen. The ^ ∨ ✓ bar above the keyboard is iOS's own form bar and can't be removed from a web app.
- `fitViewport()` in `app.js` used to force `--app-h` to `screen.height` on standalone iOS as a black-bar workaround. Removed in v23: it was overshooting the real visible screen on her 13 and pushing the whole tab bar off the bottom edge (invisible, composer sat flush at the very bottom). `--app-h` now just tracks `window.innerHeight`. If a black/pink bar comes back on either phone, do not re-add the `screen.height` snap blindly — get a screenshot first and check `visualViewport` values instead.

## What Dumpling is for (v51)

He carries notes between two people. Home has three things: the envelope he holds, the write button, the jar. A new idea that is not about the notes goes in the ☰ menu or chat, or not at all. Code: `letters.js`; if it fails to load, `app.js` shows the old chat home. Never drop an unopened or unsent note, and never rewrite older saved keys. Handwriting font: Caveat (OFL).

## Christmas theme (v49)

`isXmas()` in `app.js`: on by itself Dec 1 - Jan 6 every year, by the phone's own date, both gardens. It saves nothing. Pieces are separate layers: `assets/garden-xmas.webp` and `night-xmas.webp` share the exact canvas and crop of the garden art under them; `dumpling-xmas.webp` swaps in for the avatar; lights and snow are drawn in `buildXmas()`. Rebuild the art with `tools/xmas-art.js`.

## Dev vs user phones (v35)

Braedon's phone = **dev** (`dumpling-role` = `dev`, set by 7 fast taps on the title, or by the Maker mode switch at the bottom of Settings, which shows after five taps on the version line; shows a DEV tag). Her phone = **user** (default, no tag). The two phones must NOT sync data (Braedon's call). The studio notes button (`notes.js`, v48) is dev-only: it is the one other thing allowed to call out, and only from the dev phone. Never load it for a user phone, and never write its code in this repo. `kit.js` (v50) is a copy of the studio's kit from omgbrasco/studio-app `public/kit/kit.js`: change it there, then copy it here. It runs with `stats: false`, so it sends nothing; keep it that way unless Braedon says otherwise. Dev-only extras go behind `body.dev` / `isDev()`, never on her phone.

**Server (Nov 22 2026, Braedon's call):** Dumpling's brain runs on Braedon's own Windows PC (`server/`, Ollama local AI, Tailscale Funnel). This is the ONE allowed server. Still no AI company / outbound LLM API, no paid services, no npm packages. Each phone has its own key + memory; phones never share memory. Only Dumpling-to-Dumpling messages cross between phones. The app must keep working (old built-in replies) when the server is off. Setup job: `docs/jobs/dumpling-server.md`. **Transparency is required:** she is told when her phone links, she can always see ("what do you remember about me?") and wipe ("forget everything") what the brain keeps, and the server stores no chat logs. Never add anything that records her without her seeing it.

## Play state

`localStorage` key `dumpling-play-v1`: moon color, sky, night, skin (`pink`|`blue`), `homePink36` (v36 one-time flip to pink; replaced v32's `homePink`, which replaced the old `homeBlue`).
Do not wipe it unless Braedon asks.

## Who she is talking to

On **pink** (default): the floating cutout `#buddy`.
On **blue** (night garden): the dumpling sitting on the rock in the painting.
