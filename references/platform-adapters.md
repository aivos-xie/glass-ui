# 平台适配

[简体中文](platform-adapters.md) | [English](../docs/en/platform-adapters.md)

先识别实际项目的平台与已有组件，再选材质实现。不要为了玻璃效果迁移框架、切换小程序渲染器或引入完整引擎。这里的适配思路不等于所有平台都已运行测试；实际结果见 `docs/` 中的验证记录。

## Web、React、Vue、Svelte

沿用[实现说明](implementation.md)。装饰图层独立于内容；框架负责真实状态；浏览器控制器只负责装饰。SSR 期间不访问 DOM；挂载与清理成对。指定图片折射和任意 DOM backdrop 分开验证。横向、RTL、纵向 tabs 均需保留对应方向键规则。

## Flutter

随附[glass_surface.dart](../assets/adapters/flutter/glass_surface.dart)是仅使用 Flutter SDK 的基础磨砂容器：外部阴影、圆角裁切、BackdropFilter、主题底色和高对比回退，子控件继续使用原生语义。

```dart
GlassSurface(
  reduceTransparency: userPrefersSolid,
  child: const Text('Readable glass'),
)
```

把文件复制到项目后导入；`userPrefersSolid` 来自项目设置，而不是假定 Flutter 自动提供统一的减少透明度信号。需要动画时读 `MediaQuery.disableAnimations`，不要让装饰层截获手势。多个重叠 BackdropFilter 不盲目共用 backdrop key。使用平台视图时先确认合成限制。

基础模糊不是折射。Flutter 的 `ImageFilter.shader` 路线需要检查当前 SDK、Impeller 和 `ImageFilter.isShaderFilterSupported`；不支持则用基础容器。随附样板不提供 shader，也不要求安装第三方包。[官方 BackdropFilter](https://api.flutter.dev/flutter/widgets/BackdropFilter-class.html)与[ImageFilter.shader](https://api.flutter.dev/flutter/dart-ui/ImageFilter/ImageFilter.shader.html)说明是版本核对入口。

### Flutter 整套升级

整套玻璃化的注入点是主题而不是逐个 widget：把材质角色放进 `ThemeExtension`，由 `ThemeData.extensions` 挂到应用主题，widget 只读 `Theme.of(context).extension<GlassTokens>()`。保留原 widget 树、`Navigator` 路由、`TextEditingController` 与 `FocusNode`；换表面时不改变 `TextButton`、`Checkbox`、`Form` 校验等语义组件的行为。逐类迁移（Scaffold/AppBar、NavigationBar、Card、Dialog、InputDecorationTheme），每类先对照改造前后的 `Semantics` 树与焦点顺序。

## Apple 原生

[SwiftUI 控件组](../assets/adapters/swiftui/LiquidGlassControls.swift)适用于 iOS 15+、macOS 12+。使用带 26 版 SDK 的 Xcode 编译新 API 分支。系统工具栏、导航栏或已有玻璃按钮保持系统外观，避免重复叠加。自定义操作组先完成布局和内边距，再应用一次材质。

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

替换示例中的操作和标签。媒体上方且对比稳定时选 `.clear`，文字多或背景不确定时用 `.regular`。单个按钮可在支持的系统上直接选 `.buttonStyle(.glass)`。同一控件只走一种路径。参考 Apple [材质指南](https://developer.apple.com/design/human-interface-guidelines/materials)和[自定义控件](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views)。

样板在 iOS 26、macOS 26 起调用 `glassEffect`，旧系统使用 `.thinMaterial`，减少透明度或提高对比度时改用实色。检查键盘、VoiceOver、动态字号、明暗照片与浅深主题。此仓库未在 Xcode 编译或 Apple 真机验证该样板。

## Android 与桌面

Android 先分清模糊自身内容和采样后方场景；给内容层加 blur 不会自动得到背景玻璃。优先沿用项目现有 Compose/渲染能力，核对 SDK、设备与功耗。原生 shader 或第三方库只在实际需求下引入，并保留稳定底色。

Electron、Tauri、WebView 界面根据实际引擎测试 Web 路线。窗口背后的系统 Mica、Acrylic、vibrancy 与窗口内部的玻璃控件是不同能力，不能互相作为折射成功的证明。不要按操作系统名称推断所有 WebView 行为相同。

## 微信小程序 / uni-app

随附[glass-view 组件](../assets/adapters/miniprogram/glass-view/index.json)包含 JS、JSON、WXML、WXSS。在项目自己的 `usingComponents` 中注册真实复制路径；内部 slot 保留业务控件。

```xml
<glass-view dark="{{isDark}}" enhanced="{{glassVerified}}">
  <button bindtap="save">保存</button>
</glass-view>
```

`enhanced` 默认 false，以实色底保证可读；只有目标渲染器和真机验证通过后才传 true。不要以 `wx.canIUse` 的任意字符串、浏览器 `CSS.supports` 或开发者工具画面代替真实绘制验证。不要为了本 Skill 自动更改 `app.json` 的渲染器、基础库或 A/B 配置。

WXSS 与浏览器 CSS 能力不同；降级应由显式类/属性控制，不只依赖 `@supports`。重点检查圆角裁切、原生组件层级、滚动性能、键盘和安全区。分别记录 iOS、Android 与桌面微信结果；uni-app 的 H5、小程序、App 输出也分别验证。背景副本只能用于明确提供的装饰图片，不能复制有状态表单或假设固定偏移永远对齐。参照[WXSS 官方说明](https://developers.weixin.qq.com/miniprogram/dev/framework/view/wxss.html)。

### 小程序整套升级

小程序没有主题 provider，注入点是全局 WXSS 变量与自定义组件封装：在 `app.wxss` 里定义 `page` 级 CSS 变量承载材质角色，页面通过 class 继承；只有需要统一顶栏时才改 `navigationStyle: custom`，并自行补齐状态栏高度、胶囊位置与返回逻辑，同时保留 `navigator` 的原始跳转语义。表单使用原生 `input`、`picker`，玻璃只加在外层容器，`glass-view` 的 slot 承载原业务控件。逐页迁移前先确认 `tabBar`、分包页面与 `onShow` 的数据刷新没有被改动。
