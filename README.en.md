# Glass UI · A portable glass interface skill

[English](README.en.md) | [简体中文](README.md)

**[Explore the live glass components →](https://aivos-xie.github.io/glass-ui/)** · Chinese and English, light and dark themes, material controls, and working interactions.

[Download the released Skill](https://github.com/aivos-xie/glass-ui/releases/latest/download/glass-ui.zip) · For this branch, select **Code → Download ZIP** on GitHub, extract the archive and open `assets/demo/index.html`. See [INSTALL.en.md](INSTALL.en.md) for installation.

![Liquid Glass focus card and five material choices](docs/preview-liquid.jpg)

[Mobile](docs/preview-liquid-mobile.jpg) · [Light theme](docs/preview-liquid-light.jpg) · [Web materials](docs/en/materials-and-motion.md) · [SwiftUI controls](assets/adapters/swiftui/LiquidGlassControls.swift)

[Try the spotlight and 3D card directly](https://aivos-xie.github.io/glass-ui/#spotlight-demo): watch the internal pointer light, local rim highlight, tilt of up to 4°, and smooth return on exit.

Reusable glass UI design instructions and component examples for AI agents that can read Markdown and project files. It supports both individual components and a consistent migration of existing frontend pages, component libraries, or full products while preserving component semantics, APIs, data flow, and interactions. The core follows the [Agent Skills format](https://agentskills.io/specification) and does not depend on Codex, Claude, or vendor-specific tools.

## Install with one message to your agent

Copy this sentence into your agent:

> Install the Glass UI skill from https://github.com/aivos-xie/glass-ui, read INSTALL.en.md first, choose the installation or instruction integration supported by your current agent, verify it, and report the installation path.

The agent follows the [installation guide](INSTALL.en.md) to select its own destination. Hosts with native skills use native discovery. Other hosts can load the skill through project instructions. A chat-only product without file or configuration access can use the instructions for the current conversation, but cannot claim a persistent installation.

This repository is public and can be read and installed directly. Your agent still needs network access to GitHub.

## Supported environments

| Environment | Integration |
| --- | --- |
| Codex, Claude Code, Cursor, Gemini CLI, GitHub Copilot, OpenCode, Cline, Windsurf, and other supported hosts | Select the matching agent in Skills CLI and install the complete resource directory |
| Other hosts supporting Agent Skills or `SKILL.md` | Copy the directory to the skill location documented by that host |
| Hosts with project instructions but no native skills | Store the resources locally and add a small instruction that loads them when relevant |
| Custom agents and API workflows | Load `SKILL.md` as task instructions and provide its referenced resources as needed |

Capabilities depend on the host's file, editing, terminal, and browser tools. Installation checks and runtime tests in individual products are reported separately.

## Terminal installation

The tested installer is `skills@1.9.0`, which requires Node.js 22.20.0 or newer and Git. These are installer requirements, not runtime dependencies of Glass UI.

```bash
# Example for Claude Code; replace claude-code with your agent's identifier.
npx --yes skills@1.9.0 add aivos-xie/glass-ui --skill glass-ui --agent claude-code --global --copy --yes
```

Common identifiers are `codex`, `claude-code`, `cursor`, `gemini-cli`, `github-copilot`, `opencode`, `cline`, and `windsurf`. [Skills CLI](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) maintains the full list and directory mappings.

For a project-only installation, omit `--global` and run from the project root. To install for several explicitly selected agents, use arguments such as `--agent claude-code cursor`. Without Node.js, or for another host, follow the [installation path without the CLI](INSTALL.en.md#installation-without-the-cli).

## Use the skill

Try this after installation

> Use $glass-ui to give the bottom navigation and floating buttons an iOS or macOS Liquid Glass finish. Bend the backdrop around the corners, keep text and icons sharp, and preserve selection, keyboard and click behavior.

> Use the Glass UI skill to add frosted glass cards, pointer-lit borders, and a sliding selection pill to this page while preserving its existing behavior.

For a whole-UI upgrade, the agent first inventories shared components and current interactions, then defines shared material tokens and migrates by component category:

> Use the Glass UI skill to upgrade this existing Web project into a consistent glass UI. Preserve every component's purpose, props/APIs, routes, data behavior, and keyboard interactions. Inventory first, migrate in groups, and run behavior regressions.

Hosts with explicit skill syntax can also use their own syntax, such as `$glass-ui` in Codex. A request for one switch, form, button, or navigation component only needs that component; it does not require the entire demo.

You can name the component to generate or adapt directly:

> Use the Glass UI skill to generate a glass button with a loading state, keeping this project's existing submission logic.
>
> Use the Glass UI skill to add frost, an internal spotlight, and tilt up to 2° to the existing card.
>
> Use the Glass UI skill to generate a glass data table connected to the existing data, sorting, and pagination.

Describe the component, content, states, material, and interactions in natural language; no fixed parameter form is required. The agent generates real source files for the current stack, integrates them, and validates them. Components absent from the [recipe list](docs/en/components.md) are composed according to their semantics and structure. Options such as a requested tilt angle are implemented by the agent; they are not existing controller parameters with matching names. Generated components run as part of the project.

Two [on-demand presets](docs/en/presets.md) are available: **settings navigation capsule** (horizontal / vertical) and **sidebar drawer**. Ask directly:

> Use glass-ui’s “settings navigation capsule” preset to adapt this settings page, with dark frost and fine silver edges, preserving selection and keyboard behavior.
>
> Use glass-ui’s “sidebar drawer” preset for a glass details sidebar. Preserve disclosure and focus behavior, and keep the original opener usable after collapse.

[Open the preset samples](docs/presets/index.html). The agent extracts needed parts into independently running project code. Bundled samples target Web; native platforms adapt the corresponding rules.

## Interactions

Switch the background and watch the corners of the focus card. Compare Liquid and Frosted in the dock. Switch off rim refraction in the materials panel to see where the image bends.

- **Glass cards:** a soft pointer spotlight, local border highlights, a maximum total tilt of 4°, and smooth reset on exit.
- **Selection pills:** directional stretching, a small spring settle, continuous rapid retargeting, and undistorted foreground labels.
- **Component system:** liquid, frosted, clear, tinted, and prism-edge treatments for buttons, options, forms, navigation, menus, and overlays.
- **Usability:** keyboard and touch behavior, reduced motion, forced colors, and a fallback when backdrop blur is unavailable.

Open the [offline demo](assets/demo/index.html) directly. It needs no build step, remote fonts, images, or scripts. This baseline sample uses Chinese labels; the online showcase provides a Chinese/English language switch.

![Dark glass component gallery](docs/preview-dark.png?v=20261121-dark-glass)

![Transparent glass navigation pill](docs/preview-navigation.png?v=20261121-dark-glass)

![Spotlight and 3D card during real pointer hover](docs/preview-spotlight.png?v=20261121-dark-glass)

These three gallery, navigation and hover screenshots are from the previous version. See the new [desktop](docs/preview-liquid.jpg), [light](docs/preview-liquid-light.jpg) and [mobile](docs/preview-liquid-mobile.jpg) examples.

## Enhanced capabilities

- **Choose a rendering route:** distinguish frosted surfaces, known-image refraction, arbitrary DOM backdrops, and video/shader work requiring additional implementation. Keep their compatibility evidence separate.
- **Movable image lenses and vertical navigation:** align the image layer, reuse displacement maps during movement, and support horizontal/vertical/RTL pills with disabled-item skipping.
- **Quality and readability controls:** full / balanced / static modes, with independent responses to reduced transparency, increased contrast, and reduced motion.
- **Platform examples** include regular and clear glass in SwiftUI, a Flutter SDK frosted container, a mini-program component with a solid default, and integration guidance for Apple, Android, desktop, and uni-app.
- **Repeatable validation:** a multi-engine browser script with actual results and untested platforms recorded separately.

See [research notes](docs/en/research-notes.md) for all five references, reviewed revisions, and adoption decisions. New implementations were written independently, without copying third-party code or images.

![Edge refraction in the known-image lens](docs/preview-lens.png)

## Documentation

| Topic | English | 简体中文 |
| --- | --- | --- |
| Installation | [Installation guide](INSTALL.en.md) | [安装说明](INSTALL.md) |
| Skill instructions | [Skill guide](docs/en/skill-guide.md) | [Skill 入口](SKILL.md) |
| Materials and motion | [Reference](docs/en/materials-and-motion.md) | [材质与交互](references/materials-and-motion.md) |
| Components | [Recipes](docs/en/components.md) | [组件配方](references/components.md) |
| On-demand presets | [Settings navigation and sidebar](docs/en/presets.md) | [按需预设](references/presets.md) |
| Framework integration | [Implementation](docs/en/implementation.md) | [实现与选库](references/implementation.md) |
| Validation | [Checklist](docs/en/validation.md) | [验收清单](references/validation.md) |
| Design decisions | [Material hierarchy and brand](docs/en/design-system.md) | [设计决策](references/design-system.md) |
| Rendering and performance | [Routes and image lenses](docs/en/rendering-and-performance.md) | [渲染与性能](references/rendering-and-performance.md) |
| Platform adapters | [Native and mini-program guidance](docs/en/platform-adapters.md) | [平台适配](references/platform-adapters.md) |
| Reference projects | [Research and adoption decisions](docs/en/research-notes.md) | [参考记录](references/research-notes.md) |
| Online showcase | [Usage and publishing](docs/en/website.md) | [体验与发布](docs/website.md) |

## File structure

```text
SKILL.md                     Shared skill entrypoint
README.en.md / README.md      English and Simplified Chinese overview
INSTALL.en.md / INSTALL.md    Installation instructions for the agent
agents/openai.yaml           Optional Codex metadata; other hosts may ignore it
references/                  Original material, component, and validation references
docs/en/                     English skill guide and technical references
assets/demo/                 Standalone HTML / CSS / JavaScript examples
assets/adapters/             SwiftUI, Flutter and mini-program examples
scripts/check_assets.py      Resource, link, semantic, and bilingual alignment checks
scripts/validate_browser.mjs Optional multi-engine checks and screenshots
docs/                        Screenshots and validation records
docs/index.html              GitHub Pages showcase (main branch, /docs)
```

## Validation

The [Liquid Glass regression report](docs/liquid-validation.json) records 113 passing checks. The offline suite ran 25 checks each in Chromium, Firefox and Playwright WebKit. Chromium also passed 19 showcase and 19 card hover checks. The card and dock tests isolate refraction over a known image and check center stability. Validate arbitrary page backdrops separately per engine. The SwiftUI example was parsed for syntax only. Xcode builds and physical devices remain untested.

The records below cover earlier versions.

The [showcase validation record](docs/website-validation.json) reports 19 passing checks for the dark default, language switching, component search, code and configuration copying, configuration downloads, and responsive layouts. The [card hover record](docs/card-hover-validation.json) reports 57 passing checks across Edge, Firefox, and Playwright WebKit for real pointer light, local border highlights, tilt limits, and smooth reset. The [material and fallback record](docs/material-validation.json) separately covers dark materials and solid fallbacks. See the [showcase guide](docs/en/website.md) to reproduce them.

The [offline sample validation record](docs/browser-validation.json) reports 66 passing checks on Windows on 2026-11-21: 22 each in Edge, Firefox, and Playwright WebKit, with no skips. These cover the dark default and theme switching, existing interactions, vertical navigation, image-refraction pixel differences, quality settings, and accessibility fallbacks. The WebKit result is not Safari or physical iPhone certification.

The [adapter validation record](docs/adapter-validation.json) reports no static-analysis issues and four passing widget tests with Flutter 3.44.8. The mini-program adapter has only received source checks, with no DevTools or physical-device run. Apple and Android native guidance has not been compiled or validated on devices.

The [historical UI validation record](docs/validation.json) retains the initial 20 checks, and the [historical showcase core record](docs/website-core-validation.json) retains 66 checks from the earlier website. See [validation instructions](docs/en/validation.md) for the new suite and its scope.

The [installation validation record](docs/installation-validation.json) reports installation checks separately. It does not claim runtime testing inside every supported agent product.

Run the resource checker with Python 3 and its standard library:

```bash
python scripts/check_assets.py
```

When integrating into a project, use the [implementation reference](docs/en/implementation.md) and validate the project's actual framework, backgrounds, browsers, and interactions.
