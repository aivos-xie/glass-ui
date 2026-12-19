# Materials and motion

[English](materials-and-motion.md) | [简体中文](../../references/materials-and-motion.md)

## Layering

Back to front: a varied scene background → background processing layer → translucent tint → thickness and shadow → fine edge highlights → pointer spotlight → content and focus indicators. Background processing and content must be siblings; do not apply `filter` to a content ancestor. Set decorative layers to `pointer-events: none` and `aria-hidden="true"`.

Glass needs visible background detail. A transparent white card on solid white provides few material cues. Prefer the existing background; a showcase may use static, soft color shapes, but a business page does not need gradient spheres. Decoration must not overpower the information hierarchy.

Components still need a backdrop after scrolling. Avoid using a fixed-height hero decoration as the only background for a whole glass page. Use a fixed static backdrop or regional scenes, then recheck coverage after panel changes and content edits. Backgrounds provide light and color cues; foreground text remains clear and opaque.

## Transparent Liquid Glass for iOS and macOS styling

Identify what actually passes behind the controls. Keep the image, color bands or scrolling content continuous through the center and bend it along a narrow rim. Pair opposing highlights with a shaded inner lip and a short contact shadow. Keep edges visible at rest. Use the product’s own scene. The colorful waves in the demo are for comparison.

| Scene | Web starting point | Adaptation |
| --- | --- | --- |
| Floating actions, playback controls and short labels over artwork | Set `data-material="liquid"` on a container and `data-glass-variant="clear"` on the control. Blur starts at 3px with a white film at .09 in light and .065 in dark mode | Add a local scrim on variable backgrounds. The dark example uses a .29 navy scrim with extra shading behind the progress label. In light mode use .32 white on the card and .41 on the dock |
| Navigation or toolbars over changing content | Use the same container and omit the variant for regular glass. Start with 10px blur, light alpha .31 and dark .24 | Check scrolling, selected and disabled states. Strengthen the scrim when needed |
| Sidebars, dialogs and long text | Keep the content surface stable. Use `--g-panel-film` for dialogs | Prioritize readable text. Avoid blurring each list row independently |

Extract the theme, scoped controls and fallback rules from [glass.css](../../assets/demo/glass.css). Put the material on an **ancestor** of the control. Preserve the real button, events and focus. This example only needs CSS.

```html
<div data-material="liquid">
  <button class="g-button" data-glass-variant="clear" type="button">Play</button>
</div>
```

For refraction, put a decorative image with a unique ID in the same scrolling container. Replace `cover` with that ID. Load [lens-map.js](../../assets/demo/lens-map.js) before [glass.js](../../assets/demo/glass.js). Call `const dispose = GlassUI.mount(container)` after layout and `dispose()` on unmount. Keep the `.glass__content` and `.glass__refraction` rules to position the generated SVG below the foreground. Only the rim receives displacement.

```html
<div data-material="liquid" style="position:relative">
  <img id="cover" src="tide.svg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <div class="glass" data-glass-variant="clear" data-glass-optics data-glass-backdrop="cover">
    <div class="glass__content"><!-- Retain existing controls and padding --></div>
  </div>
</div>
```

- Use a borderless, co-scrolling image with a stable relative position. The adapter supports `fill` or centered `cover`. See [tide.svg](../../assets/demo/tide.svg). Check alignment on image swaps, viewport resizing and control resizing. Rotation, independent scrolling or video requires host coordinate mapping and sampling.
- For general content, keep the CSS base. Using `data-glass-optics` alone attempts SVG backdrop displacement. Browsers can accept the syntax and skip the effect. Retain the translucent fill and directional highlights. Never clone interactive DOM.
- Toggle `data-glass-optics="off"` and `"on"` at the same position. Verify bending at the rim and a stable center and labels. Balanced quality and reduced motion disable displacement. Reduced transparency, static quality, forced colors and increased contrast use solid surfaces.
- For native apps, consult [platform adapters](platform-adapters.md). Web approximates the appearance. Report the actual devices, engines and observed results separately.

## Starting presets

| Material | Use | Light surface alpha | Blur | Edges and refraction |
| --- | --- | --- | --- | --- |
| Light glass | Inputs, small buttons, option tracks | .18–.38 | 8–12px | Fine border; no displacement by default |
| Frosted | Panels, cards, menus | .35–.60 | 16–24px | Soft light and restrained inner highlights |
| Clear liquid | Shared pills, switch thumbs | .16–.35 | 3–8px | Edge thickness and optional local refraction |
| Tinted | Primary buttons, tags, selected states | .15–.30 brand color | 12–20px | Preserve text contrast and include a graphic state marker |
| Prism | Accent component edges | Same as clear liquid | Same as clear liquid | Very narrow colored edges, never a full rainbow surface |

Define surface, ink, muted, border, and shadow tokens separately for dark mode; do not just invert the background. These values are tuning starting points, not mandatory styling. Override the tokens in `assets/demo/glass.css` as needed.

For a pronounced dark glass showcase, the following values are useful starting points, not a required palette for business interfaces:

| Layer | Dark showcase starting point | Tuning priority |
| --- | --- | --- |
| Page and frosted panel | A base such as `#0d111e`; dark blue-gray surface alpha .40–.48, for example `rgba(29,36,56,.44)`; blur 16–18px | Reveal the backdrop while measuring text contrast |
| Option track | Transparent white alpha .04–.08; blur 6–10px | Quieter than the selected item, without another thick frost layer |
| Shared selected pill | Transparent white or a pale tint at alpha .06–.13; blur 3–5px | Narrow upper highlight and restrained lower shadow; no solid white fill |
| Buttons and chips inside a panel | Transparent fill; blur 0–4px | Distinguish borders and states without repeating strong frost |

For example, a 9px track, 5px pill, and 3px nested button remain distinct from an 18px frosted container. Start border alpha around .20–.30 and narrow upper highlights around .40–.60, keeping highlights directional and tuning against the actual scene. Scope frosted surface overrides to their theme and material so a global dark surface does not replace clear, tinted, or prism presets.

If the result resembles a white block or gray plastic, check backdrop coverage, stacked fill opacity, repeated blur flattening the scene, and equally bright edges. Remove unnecessary layers and restore background cues before adjusting highlights. More blur or a whole-surface glow is not the first fix.

Ribbed or embossed glass, water ripples, and 3D crystal are advanced presets. Add custom displacement maps or WebGL materials only when requested and explain the additional implementation needed. The included demo does not claim to provide these effects.

## Pointer-responsive cards

The fixed outer `[data-glass-card]` receives `pointermove` and supplies the measured rectangle. The inner `[data-glass-face]` transforms. Batch layout reads before writing CSS variables to avoid repeated layout work. Refresh measurements through ResizeObserver, scrolling, or the next valid event. Stop requestAnimationFrame (RAF) when the page is at rest.

Let the normalized position relative to the center be `u,v ∈ [-1,1]`, mapped to `rx=-v, ry=u`. Limit the combined angle, not just each axis. For a maximum `m=4π/180`, calculate `a=abs(rx*m), b=abs(ry*m)`, constrain the vector to radius `m`, then check the actual normal deviation with `acos(cos(a)*cos(b))`. The example controller applies an additional proportional correction so corners also remain within 4°.

Use time-based smoothing, `a = 1 - exp(-dt/τ)`, so refresh rate does not change the feel. Default tilt uses τ≈70ms; reset uses τ≈100ms and approaches rest within about 350ms. Clear the target on pointer exit, `pointercancel`, window blur, and page hiding. Reset immediately when `prefers-reduced-motion` changes. Do not enable pointer-following tilt for coarse pointers.

Start with a spotlight around 160px and alpha .08–.16. If it is hard to see on a light surface, check the backdrop and surface fill before adjusting the light's tint or strength. Mask border lighting to a narrow ring around 1px. A whole-card `box-shadow` is not a local edge spotlight. Without mask support, retain a normal fine border.

## Shared selection pill

Use one absolutely positioned pill, with buttons and text on a separate layer. Actual option widths and positions determine its resting target; do not hardcode equal widths. Work in track content coordinates, accounting for borders, padding, and horizontal scrolling.

The example uses separate springs for the left and right edges. Moving right makes the right edge slightly stiffer and the left edge softer; moving left reverses this. Limit velocity-dependent extension to about 12% of target width. Apply any small height compression only to the background. Calculate spring steps in seconds and cap large frame intervals to prevent jumps when resuming a background tab. The settling threshold limits position error to ≤.35px. Framework implementations may use an existing Motion spring.

Repeated clicks must not restart from the old option. New targets inherit both edges' current positions and velocities. Remeasure and align immediately after size changes; align directly under reduced motion. Dragging is optional and cannot replace click or keyboard interaction. The included baseline supports clicks, keyboard control, and pressed expansion; it does not implement drag-to-select. The controller exposes no runtime switch: to turn the spotlight or motion off, zero the related token (for example `--g-glow: 0`) or use `data-glass-motion="off"`, keeping the structure and decorative layers instead of removing nodes or rewriting controller state.

## Refraction enhancement

Use `backdrop-filter: blur(...)` as the baseline. The example enhancement uses `backdrop-filter: url(#...) blur(...)`. SVG `feImage` supplies an RG displacement map generated from rounded-edge distance, and `feDisplacementMap` changes background sampling only near the edges.

- An RG midpoint around 128 represents zero displacement. Near curved edges, vary RG along the normal; keep the center almost neutral.
- Use `color-interpolation-filters="sRGB"` to match the generated map and prevent color-space conversion from shifting its neutral value.
- Update map dimensions to match actual component dimensions. Use unique instance IDs for multiple independent pills.
- SVG displacement is a visual approximation, not an optical simulation. CSS prism borders are not true RGB-channel dispersion. Use an appropriate shader or library for real dispersion and validate it separately.
- `CSS.supports` checks syntax only. Even after the user explicitly enables the enhancement, compare screenshots against a text and grid background. Fall back to the base layer if it does not work.
- Never apply an ordinary `filter: url(...)` to text nodes or button containers; that would deform the foreground as well.

Disable expansion, displacement, and spring bounce under reduced motion. Under `forced-colors`, use solid borders and selection markers in system colors. Without backdrop support, increase surface opacity and preserve the complete structure.

Keep the ordinary SVG known-image route separate from arbitrary-DOM backdrop filtering; see [rendering and performance](rendering-and-performance.md). Vertical pills use the same leading/trailing-edge logic on the vertical axis, without deforming foreground text. Increased contrast or reduced transparency uses a stable solid fill and disables displacement rather than merely slowing animation.

Do not require a negated query for an unknown `prefers-reduced-transparency` feature before showing the base material. Supply usable baseline styles, then apply solid overrides under the supported positive `reduce` condition. Retain explicit `data-glass-transparency="reduced"`, static-quality, and no-blur routes. Check cascade priority so later gradients, shadows, and filters cannot overwrite the fallback. Forced colors use system colors, including when reduced transparency is also active; a custom solid override must not replace them.
