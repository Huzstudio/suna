# Suna Design System

Suna is Huz Studio’s React design system. It includes 90 components, design tokens, light and dark themes, and SVG icons. The documentation app provides searchable guides and live examples.

| Package | Responsibility |
| --- | --- |
| [`@huzstudio/suna-tokens`](packages/suna-tokens) | Canonical tokens, CSS variables, TypeScript and Figma handoff |
| [`@huzstudio/suna-themes`](packages/suna-themes) | Themes, React and SSR adapters, fonts and theme compiler |
| [`@huzstudio/suna-icons`](packages/suna-icons) | React SVG icons |
| [`@huzstudio/suna-ui`](packages/suna-ui) | React components and component styles |

## Develop locally

Use Node.js 24.24.0 and pnpm 10.32.1.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter @huzstudio/suna dev
```

## Use in an application

Once the packages are published, install the packages your application uses. Import token and theme styles before component styles.

```sh
pnpm add @huzstudio/suna-tokens @huzstudio/suna-themes @huzstudio/suna-ui
```

```tsx
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/theme.css";
import "@huzstudio/suna-ui/styles.css";
import { Button } from "@huzstudio/suna-ui";

export function SaveButton() {
  return <Button>Save</Button>;
}
```

Suna is licensed under [Apache-2.0](LICENSE). Vendored [icons](packages/suna-icons/licenses) and [fonts](packages/suna-themes/LICENSES) include their upstream licenses and notices.
