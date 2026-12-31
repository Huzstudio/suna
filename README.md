<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://suna.huzstudio.com/brand/suna-horizontal.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://suna.huzstudio.com/brand/suna-symbol.svg" />
    <img src="https://suna.huzstudio.com/brand/suna-symbol.svg" alt="Suna logo" width="144" />
  </picture>
</p>

<h1 align="center">Suna Design System</h1>

<p align="center">
  React components, design tokens, themes, and icons for building consistent product interfaces.
</p>

<p align="center">
  An open-source project by <a href="https://github.com/Huzstudio">Huz Studio</a>.
</p>

<p align="center">
  <a href="https://github.com/Huzstudio/suna/actions/workflows/ci.yml"><img src="https://github.com/Huzstudio/suna/actions/workflows/ci.yml/badge.svg" alt="Suna CI status" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Apache%202.0-blue" alt="Apache 2.0 license" /></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#packages">Packages</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="#development">Development</a> ·
  <a href="https://github.com/Huzstudio/suna/issues">Issues</a>
</p>

## Overview

Suna is a modular design system for React 19 applications. Its 90 components cover typography, layout, forms, navigation, overlays, feedback, data display, and financial interfaces. The documentation app includes a searchable component catalog, live examples, and installation and architecture guides.

- **Shared foundations.** A canonical Design Tokens Community Group (DTCG) source generates CSS variables, TypeScript exports, resolved JSON, and data for Figma handoff.
- **Theme support.** Light, dark, and system preferences, scoped themes, and server-rendering helpers are available through the theme package.
- **Component-level imports.** Load the complete stylesheet or import CSS for individual components.
- **Keyboard and screen-reader behavior.** Components use native controls where applicable. Automated checks cover keyboard interactions, semantic markup, and browser behavior.

## Suna CLI

[Use the Suna CLI](./packages/suna-cli) to configure a React app, add UI exports and copy blocks. Preview changes with `--dry-run`.

## Suna Blocks

[Explore the 24 React examples](./packages/suna-blocks) and copy a layout into your project.
The private gallery uses the public packages below. Each example includes its own setup instructions.

## Packages

| Package                                            | What it provides                                                                                                              |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [`@huzstudio/suna-tokens`](./packages/suna-tokens) | Design tokens for color, typography, spacing, motion, and other foundations. Includes CSS, TypeScript, and DTCG JSON exports. |
| [`@huzstudio/suna-themes`](./packages/suna-themes) | Semantic theme styles, the React theme provider, SSR helpers, bundled fonts, and a theme compiler.                            |
| [`@huzstudio/suna-icons`](./packages/suna-icons)   | Typed SVG icon components with named React exports.                                                                           |
| [`@huzstudio/suna-charts`](./packages/suna-charts) | Responsive SVG charts with grouped and stacked series, keyboard navigation and optional data tables. |
| [`@huzstudio/suna-ui`](./packages/suna-ui)         | The React component library, TypeScript declarations, and aggregate and component-level styles.                               |

The UI package uses Themes, which maps Tokens to semantic roles such as text, surface, and border. Icons can be installed independently in a React application.

## Quick start

### Run Suna from source

Use Node.js **24.24.0**, pnpm **10.34.10**, and Python 3.12 or newer for icon generation and verification.

```sh
git clone https://github.com/Huzstudio/suna.git
cd suna
pnpm install --frozen-lockfile
pnpm build
```

Open [suna.huzstudio.com](https://suna.huzstudio.com) to explore the documentation, foundations, and component examples.

### Use Suna in a React application

Suna is available on npm. In an application with React and React DOM `^19.3.1`, install the packages used by the example below.

```sh
npm install @huzstudio/suna-tokens @huzstudio/suna-themes @huzstudio/suna-ui
```

Load the styles once in your application entry point or root layout.

```tsx
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/theme.css";
import "@huzstudio/suna-ui/styles.css";
```

Set `data-theme="light"` or `data-theme="dark"` on the document root for a fixed theme. For user-selectable themes or overlays that render in a portal, wrap the application in [`ThemeProvider`](./packages/suna-themes#react).

```tsx
import { Button, Field, Input } from "@huzstudio/suna-ui";

export function NameForm() {
  return (
    <form>
      <Field label="Name">
        <Input name="name" autoComplete="name" required />
      </Field>
      <Button type="submit">Continue</Button>
    </form>
  );
}
```

For an individual component, import its JavaScript and CSS subpaths. Keep the shared token and theme styles loaded.

```tsx
import { Button } from "@huzstudio/suna-ui/button";
import "@huzstudio/suna-ui/button.css";
```

See the [installation guide](https://suna.huzstudio.com/installation/) for pnpm, optional icons, and theme setup.

## Documentation

- [Suna documentation](https://suna.huzstudio.com) contains the guides and live examples. The site source is in the Platform repository.
- [Changelog](https://suna.huzstudio.com/changelog/) lists unreleased changes and release notes.
- [Component registry](./packages/suna-ui/registry/components.json) drives the published component catalog.
- [Component specifications](./packages/suna-ui/specifications) explain component behavior, variants, accessibility, and composition.
- [Release criteria](./docs/RELEASE.md) tracks package verification and the checks required before npm publication.

The checksummed design specifications and historical acceptance records preserve their original names and examples. Use the live documentation and package READMEs for current Suna installation and API usage.

## Development

Run the following from the repository root after installing workspace dependencies.

```sh
pnpm build
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm spec:verify
```

To test the packed packages in Next.js and Vite, install Chromium, Firefox, and WebKit with `pnpm --filter @huzstudio/suna-themes exec playwright install chromium firefox webkit` and run `pnpm suna:compatibility` after the workspace build. Pass `--archives <directory>` to verify the exact output of `pnpm suna:pack`. The [CI workflow](./.github/workflows/ci.yml) checks the lockfile, dependencies, build, package contracts, protected specifications, tests, and package archives.

When reporting a component issue, include the component name, theme, browser, and a minimal reproduction. For a contribution, keep the change focused and update the relevant examples and tests.

## License

Suna is licensed under [Apache-2.0](./LICENSE). Vendored [icons](./packages/suna-icons/licenses) and [fonts](./packages/suna-themes/LICENSES) carry their upstream licenses and notices.
