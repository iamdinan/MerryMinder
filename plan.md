# Plan

Status key: `[x]` done, `[ ]` left.

## Phase 1: Layout and countdown
- [x] index.html skeleton, layers, night-sky gradient
- [x] Pure date math (`js/time.js`) and Node tests
- [x] Four split-flap cards, updated from the real clock every second
- [x] Dec 25 celebration state, rollover from Dec 26

## Phase 2: Scene art
- [x] Stars, moon, hills, string lights
- [x] Trees, cabin, snowman, gifts
- [x] Santa, sleigh, reindeer

## Phase 3: Snow
- [x] Canvas flakes with parallax (150 to 250), DPR and resize handling
- [x] Cursor repulsion and swirl, smooth return
- [x] Snow piling up on the ground

## Phase 4: Interactions
- [x] Background gust
- [x] Trees, sleigh, reindeer, snowman, gifts, stars, moon, cabin, cards
- [x] Easter eggs

## Phase 5: Polish
- [x] Web Audio effects and mute toggle (off by default)
- [x] Mobile, landscape phone and wide layouts
- [x] Reduced motion
- [x] Keyboard access and labels

## Phase 6: Test
- [x] Countdown edge cases
- [x] Every interaction
- [x] Mobile viewport, reduced motion, console clean

## Phase 7: Docs
- [x] README and banner (`assets/banner.svg`)
- [x] List of interactions (`FEATURES.md`)

## Phase 8: Hosting
- [x] Cloudflare Pages at merryminder.pages.dev, deployed from `main`
- [x] Repo renamed to MerryMinder; GitHub Pages `CNAME` removed

## Phase 9: Search and sharing
- [x] Search Console verification file
- [x] Title, description, canonical URL, Open Graph and Twitter tags, structured data
- [x] Link-preview image (`assets/og-image.png`), `robots.txt`, `sitemap.xml`
- [x] Fixed page title, so search results do not show the remaining time
- [x] Icon files for Google Search and phone home screens
- [ ] Submit the sitemap and request indexing in Search Console

## What's left
- The open Search Console item in Phase 9.
- Not tested: real phones, Safari, Firefox, and how the sounds come across by ear.
