![MerryMinder](assets/banner.svg)

# MerryMinder

A playful, interactive page that counts down to midnight on December 25 in your local time.
Click around the snowy scene: Santa, the reindeer, the snowman, the trees and the gifts all react.
There are a couple of easter eggs to find, too. See [everything you can do](FEATURES.md).

**Live:** [merryminder.pages.dev](https://merryminder.pages.dev)

## Run

Open `index.html` in a browser. It is plain HTML, CSS and JavaScript, with nothing to install or build.

To preview Christmas Day, add `?now=2026-12-24T23:59:50` to the URL.

## Test

```
node tests/time.test.js
```

## Deploy

The site is hosted on Cloudflare Pages. Every push to `main` deploys it, with no build command
and `/` as the output directory.

---

## License

[MIT](LICENSE)

---

Enchanted by [Dinan](https://iamdinan.github.io) 🪄
