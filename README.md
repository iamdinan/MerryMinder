![MerryMinder](assets/banner.svg)

# MerryMinder

A playful, interactive countdown to midnight on December 25, in your local time.
Click around the snowy scene: Santa, the reindeer, the snowman, the trees and the gifts all react,
and there are a couple of easter eggs to find. See [everything you can do](FEATURES.md).

**Live:** [merryminder.pages.dev](https://merryminder.pages.dev)

## Run

Open `index.html` in a browser. It is plain HTML, CSS and JavaScript, with nothing to install or build.

URL options:

- `?now=2026-12-24T23:59:50` starts the clock at that local time, to preview Christmas Day.
- `?motion=reduce` or `?motion=full` overrides the device's motion setting.

## Test

```sh
node tests/time.test.js
```

## Deploy

Hosted on Cloudflare Pages. Every push to `main` deploys the repo root, with no build step.

## License

[MIT](LICENSE)

---

Enchanted by [Dinan](https://iamdinan.github.io) 🪄
