# MerryMinder

A single interactive page that counts down to December 25, 00:00 local time. Plain HTML, CSS and
JavaScript: no framework, build step or packages.

## Run
Open `index.html` by double-clicking it. No server is needed.

URL parameters for testing:
- `?now=2026-12-24T23:59:50` starts the clock at that local time
- `?motion=reduce` or `?motion=full` overrides the system motion preference

## Deploy
Cloudflare Pages serves the repo root at https://merryminder.pages.dev and deploys every push to
`main`. There is no build command and no custom domain.

## Test
- `node tests/time.test.js` checks the date math. Run it after touching `js/time.js`.
- The rest is manual: open the page with the parameters above, click each item, check a 375px-wide
  viewport, and confirm the console is clean.

## Files
| Path | Role |
| --- | --- |
| `index.html` | Layers and placeholders, script order; title, description, preview and search tags |
| `css/style.css` | All styles, in numbered sections |
| `js/core.js` | The `XMAS` global: math, motion preference, pointer, frame loop, `play`, `interactive` |
| `js/time.js` | Pure countdown math, shared with Node |
| `js/countdown.js`, `js/cards.js` | Flip cards and ticking; card sparkles |
| `js/art.js`, `js/scene.js` | All SVG drawings; placing them, and background clicks |
| `js/snow.js` | Snowfall canvas, cursor push, ground drift, gusts |
| `js/fx.js` | Particle canvas: confetti, sparks, smoke, ornaments, gifts |
| `js/bubble.js`, `js/sound.js` | Speech bubbles; Web Audio effects and the toggle |
| `js/sky.js`, `js/lights.js` | Stars, moon, aurora; top lights and all bulb blinking |
| `js/trees.js`, `js/snowman.js`, `js/gifts.js`, `js/house.js` | One file per character |
| `js/reindeer.js`, `js/santa.js` | Reindeer reactions; flight path, loop, trail, gift rain |
| `js/celebrate.js` | Christmas Day effects |
| `js/main.js` | Starts the features in order |
| `assets/og-image.png` | 1200x630 link-preview image, made from `assets/banner.svg` |
| `favicon.ico`, `assets/icon-192.png`, `assets/apple-touch-icon.png` | The SVG tree icon from `index.html`, saved as images. Redo them if it changes |
| `robots.txt`, `sitemap.xml` | Crawler rules (skip `*.md` and `tests/`) and the page list |
| `google*.html` | Google Search Console verification. Do not delete |

## Conventions
- Classic scripts, not ES modules: browsers block module imports on `file://`.
- Each file is an IIFE that adds one property to `window.XMAS`. Add no other globals.
- A new feature needs a script tag in `index.html` and its name in `FEATURES` in `main.js`.
- Use `X.onFrame` for per-frame work. Do not start another `requestAnimationFrame` loop.
- Use `X.interactive` for anything clickable: it covers mouse, touch, keyboard and labels.
- Use `X.play` for one-shot animations: it handles reduced motion.
- Do not put endless CSS animations inside large SVGs. They repaint every frame; see `lights.js`.
- Scene sizes use `--u`, one design pixel on a 1280x720 stage.
- Keep `plan.md` up to date.
- Keep the page's `<title>`, description and `og:` tags in step. Do not set `document.title` from
  scripts: search engines run them and index the result. Update `lastmod` in `sitemap.xml` when the
  page changes.

## Interactions
`FEATURES.md` lists every interaction and easter egg. Update it when behaviour changes.
