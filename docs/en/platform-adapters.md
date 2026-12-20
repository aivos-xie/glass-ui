# Platform adapters

[English](platform-adapters.md) | [简体中文](../../references/platform-adapters.md)

Identify the real platform and existing components before choosing an implementation. Do not migrate frameworks, switch mini-program renderers, or add a complete engine just for glass. Guidance here is not proof of runtime testing on every platform; consult the actual records in `docs/`.

## Web, React, Vue, and Svelte

Follow [implementation](implementation.md). Keep decorative layers separate from content; the framework owns real state and the browser controller owns decoration. Avoid DOM access during SSR and pair mounting with cleanup. Validate known-image refraction separately from arbitrary-DOM backdrop filtering. Horizontal, RTL, and vertical tabs keep their respective keyboard rules.

## Flutter

The included [glass_surface.dart](../../assets/adapters/flutter/glass_surface.dart) uses only the Flutter SDK for a baseline frosted container: external shadow, rounded clipping, BackdropFilter, theme-aware fill, and a high-contrast fallback. Child controls retain native semantics.

```dart
GlassSurface(
  reduceTransparency: userPrefersSolid,
  child: const Text('Readable glass'),
)
```

Copy and import the file in the project. Obtain `userPrefersSolid` from application preferences rather than assuming Flutter exposes a universal reduced-transparency signal. For animation, consult `MediaQuery.disableAnimations`. Decorative layers must not intercept gestures. Do not blindly share a backdrop key among overlapping BackdropFilters; check composition limits with platform views.

Baseline blur is not refraction. The `ImageFilter.shader` route needs checks for the current SDK, Impeller, and `ImageFilter.isShaderFilterSupported`; otherwise use the baseline container. This adapter contains no shader and requires no third-party package. Consult official [BackdropFilter](https://api.flutter.dev/flutter/widgets/BackdropFilter-class.html) and [ImageFilter.shader](https://api.flutter.dev/flutter/dart-ui/ImageFilter/ImageFilter.shader.html) documentation for version details.

### Whole-UI upgrade in Flutter

Inject a whole-UI upgrade through the theme rather than widget by widget: put material roles in a `ThemeExtension`, register it through `ThemeData.extensions`, and read it with `Theme.of(context).extension<GlassTokens>()`. Preserve the existing widget tree, `Navigator` routes, `TextEditingController`, and `FocusNode`; replacing surfaces must not change the behavior of semantic widgets such as `TextButton`, `Checkbox`, or `Form` validation. Upgrade by category (Scaffold/AppBar, NavigationBar, Card, Dialog, InputDecorationTheme), and compare the `Semantics` tree and focus order before and after each category.

## Apple native

The [SwiftUI control group](../../assets/adapters/swiftui/LiquidGlassControls.swift) targets iOS 15+ and macOS 12+. Build the new API path with Xcode and the version 26 SDKs. Keep system toolbars, navigation and existing glass buttons in their native style. Apply one material to custom action groups after layout and padding.

```swift
HStack(spacing: 16) {
    Button(action: previous) { Label("Previous", systemImage: "backward.fill") }
    Button(action: next) { Label("Next", systemImage: "forward.fill") }
}
.buttonStyle(.plain)
.padding(.horizontal, 20)
.padding(.vertical, 12)
.glassUIControls(.clear, in: Capsule())
```

Connect the host actions and labels. Choose `.clear` over media with stable contrast and `.regular` over unpredictable content or behind longer labels. A single button can use `.buttonStyle(.glass)` on supported systems. Use one treatment per control. See Apple’s [materials guide](https://developer.apple.com/design/human-interface-guidelines/materials) and [custom views](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views).

The sample uses `glassEffect` on iOS 26 and macOS 26 or newer, `.thinMaterial` on older systems and a solid surface with increased contrast or reduced transparency. Test keyboard access, VoiceOver, Dynamic Type, bright and dark photos and both themes. The example has yet to be built in Xcode or tested on Apple hardware.

## Android and desktop

On Android, distinguish blurring a view's own content from sampling the scene behind it. Blurring the content layer does not automatically create backdrop glass. Prefer the project's existing Compose/rendering capabilities and check SDK, device, and power constraints. Add native shaders or libraries only for a real requirement, retaining a stable fill.

For Electron, Tauri, and WebViews, test the Web route in the actual engine. System Mica, Acrylic, or vibrancy behind a window is different from glass controls inside it; one does not prove the other's refraction. Do not infer identical WebView behavior from operating-system names.

## WeChat mini programs and uni-app

The included [glass-view component](../../assets/adapters/miniprogram/glass-view/index.json) contains JS, JSON, WXML, and WXSS. Register its actual copied location in the project's `usingComponents`. Business controls remain inside the slot.

```xml
<glass-view dark="{{isDark}}" enhanced="{{glassVerified}}">
  <button bindtap="save">Save</button>
</glass-view>
```

`enhanced` defaults to false for a readable solid surface; enable it only after testing the target renderer and devices. Arbitrary `wx.canIUse` strings, browser `CSS.supports`, and developer-tool previews are not proof of rendering. Do not automatically change `app.json` renderer, base-library, or A/B settings for this skill.

WXSS capabilities differ from browser CSS. Use explicit classes/properties for fallbacks rather than relying solely on `@supports`. Check corner clipping, native-component stacking, scrolling, keyboard behavior, and safe areas. Record iOS, Android, and desktop WeChat separately; also test uni-app H5, mini-program, and App outputs separately. Background copies are limited to explicitly supplied decorative images, not stateful forms or permanently hardcoded offsets. Consult [official WXSS documentation](https://developers.weixin.qq.com/miniprogram/dev/framework/view/wxss.html).

### Whole-UI upgrade in mini programs

WeChat mini programs have no theme provider; inject through global WXSS variables and component wrappers. Define `page`-level CSS variables in `app.wxss` to carry material roles and inherit them through classes. Switch to `navigationStyle: custom` only when a unified top bar is required, then supply status-bar height, capsule position, and back behavior yourself while keeping the original `navigator` semantics. Keep native `input` and `picker` controls, apply glass only to outer containers, and keep business controls in the `glass-view` slot. Before migrating page by page, confirm that `tabBar`, subpackage pages, and `onShow` data refresh remain unchanged.
