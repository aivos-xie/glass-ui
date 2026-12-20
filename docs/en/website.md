# Online showcase

[English](website.md) | [简体中文](../website.md)

Visit [Glass UI](https://aivos-xie.github.io/glass-ui/) to try the working glass components. The site uses this skill's materials and interaction controllers with static HTML, CSS, and JavaScript. It needs no build step, remote fonts, or analytics scripts.

The header links and category tabs open component, material, and interaction examples. Component search locates the relevant example. Switch the language, light/dark theme, motion preference, and material. Code examples include a copy action; preserve the required styles and behavior resources when reusing a component. The menu can copy current settings or download an actual JSON file.

The showcase opens with dark Liquid Glass. Switch the background and follow a color band as it bends around the focus card. Use the dock to compare liquid, frosted, clear, tinted and prism finishes. In the materials panel, isolate the effect by switching off the rim refraction. Toggle the theme from the header. Reduced transparency uses solid surfaces. See the [material guide](materials-and-motion.md) for the settings.

The dedicated [spotlight and 3D card demo](https://aivos-xie.github.io/glass-ui/#spotlight-demo) provides a clearer background for observing the frost. Move the mouse inside the card: a soft radial light follows the pointer, and only the nearby border segment brightens. The combined tilt stays at or below 4°, then smoothly returns to rest on exit. The status explains whether interaction is active. System reduced motion, touch input, and lower quality settings keep their appropriate fallbacks instead of forcing hover animation.

## Sharing a preview

Choose the alpine lake, waves or sunset, then tap a finish or swipe across the dock. The transparency slider changes the background fill of the preview card and dock while keeping their text legible. The blur control also updates the materials panel. Rim refraction requires Liquid Glass and compatible browser and accessibility settings.

On HTTP and HTTPS pages, **Copy preview link** saves the scene, finish, transparency, blur, refraction preference, theme, language, focus switch and progress in the URL. Form entries and unrelated query parameters stay private. If the browser blocks clipboard access, copy the link from the dialog. Local files omit this button.

## Publishing and testing

The publishing source is `/docs` on the `main` branch. `docs/index.html` is the entry point, and `.nojekyll` enables direct static publishing through GitHub Pages. Before publishing a change, check Chinese and English layouts, keyboard operation, forms and overlays, reduced motion, and no-blur fallbacks. Verify that resources load beneath the `/glass-ui/` project path.

`assets/demo/` remains the standalone baseline sample. The site in `docs/` adds language switching and website features. Shared glass controllers should remain consistent between both copies. Known-image refraction only processes the included background; it does not guarantee refraction of arbitrary webpage content.

The 2026-11-21 [showcase checks](../website-validation.json) passed all 19 tests. The [offline demo core checks](../browser-validation.json) passed 22 tests each in Edge, Firefox, and Playwright WebKit: 66 total, with no skips. [website-core-validation.json](../website-core-validation.json) retains historical website-core results only; it is not the current offline run. Coverage includes Chinese/English layouts at 390, 768, and 1440px, keyboard operation, reduced motion, forced colors, and configuration export. These are not physical-device certification, a complete accessibility audit, or performance certification.

The [spotlight card checks](../card-hover-validation.json) passed 19 tests each in Edge, Firefox, and Playwright WebKit: 57 total. Real pointer motion verifies interior-light and local-border pixel changes, a combined corner tilt of at most 4°, gradual reset, and bilingual fallback behavior.

Install the optional test dependencies `playwright` and `pngjs` at the repository root, install selected browsers according to Playwright documentation, then run:

```bash
node scripts/validate_browser.mjs --browser chromium,firefox,webkit --require-all true --output offline-core-results
node scripts/validate_website.mjs --site docs --browser edge --output website-results
node scripts/validate_preview.mjs --browser chromium,firefox,webkit --output preview-results
node scripts/validate_card_hover.mjs --site docs --browser edge --output card-hover-edge-results
node scripts/validate_card_hover.mjs --site docs --browser firefox --output card-hover-firefox-results
node scripts/validate_card_hover.mjs --site docs --browser webkit --output card-hover-webkit-results
```

The preview test checks rim pixels, scene changes, transparency, swipes, keyboard navigation, reset and link restoration. Chromium also simulates touch cancellation and release.

The first command defaults to `assets/demo/` and covers [75 offline checks](../liquid-validation.json), 25 per engine. The website command covers 19 checks; the three card commands each cover 19 checks, totaling 57. Website and card commands also accept `--url https://aivos-xie.github.io/glass-ui/` to test the live site. The card checks use real pointer motion and compare interior-light and border pixels, combined tilt limits, exit reset, working actions, and preference fallbacks. Use `--browser firefox` or `--browser webkit` to test those engines separately. `edge` requires an installed Microsoft Edge browser; other environments can use `chromium` with its browser installed.

The [material checks](../material-validation.json) passed seven checks covering normal glass styles and solid, static, no-blur, and forced-colors fallbacks. Their supplemental regression records 352 Edge checks confirming that combined forced-colors and explicit solid settings retain system colors. Edge also used CDP to emulate system reduced transparency. The tested Firefox and WebKit builds did not expose that media feature, so their operating-system preference branch is not certified by these results.
