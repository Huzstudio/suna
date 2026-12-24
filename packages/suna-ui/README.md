# Suna UI

`@huzstudio/suna-ui` is a React 19 ESM package with native HTML controls, TypeScript declarations and explicit CSS. Install matching React and React DOM 19.3.1 or later within the React 19 major version. Overlay portals use React DOM.

```tsx
import { Button, IconButton, Separator, Text } from "@huzstudio/suna-ui";
import { AddIcon, SettingsIcon } from "@huzstudio/suna-icons";
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-themes/css";
import "@huzstudio/suna-ui/styles.css";

<Button leadingIcon={<AddIcon />}>Create item</Button>;
<IconButton icon={<SettingsIcon />} aria-label="Settings" />;
<Text as="p" size="md">
  Supporting copy
</Text>;
<Separator />;
```

All 90 mandatory components are available as named imports from `@huzstudio/suna-ui`. For a single component, use its registry ID, for example `import { Dialog } from "@huzstudio/suna-ui/dialog"` and `import "@huzstudio/suna-ui/dialog.css"`. Each CSS entry includes the required component styles. Use `@huzstudio/suna-ui/styles.css` for the full set. The enclosing Suna theme scope supplies the theme.

Both controls support primary, secondary, outline, ghost and destructive variants and sm, md, lg and xl sizes. The defaults are primary, md and HTML type button. Native props, submit/reset types, click handlers, `className`, `style` and React 19 element refs pass through. Button supports children, decorative leading and trailing icons and `fullWidth`. IconButton stays square and requires a meaningful `aria-label` or a valid `aria-labelledby` reference. Use non-interactive content for icon slots.

Loading is controlled. It visually hides the original content, preserves its layout and accessible name, and shows a decorative centered static indicator. The busy control retains focus and cancels button click activation and its native default action. Explicit disabled uses the native disabled state and takes precedence. Protect direct form submission and payment idempotency in the application.

Button and IconButton use a client boundary for click guards. Text and Separator remain static server-compatible components. All four render to HTML during SSR, and granular Text/Separator imports do not import the action components. Supply event handlers and interactive refs from a client component. Use native focus visibility and retain a visible adjacent focus area.

`Text` maps `md` to canonical Body/MD; its complete token contract and truncation rules are in the [Text specification](specifications/suna-ui-text.md). `Separator` keeps the canonical one-pixel divider widths. Decorative dividers use their variant border colors. Non-decorative dividers use the interactive border color for contrast on the built-in neutral surfaces. See the [Separator specification](specifications/suna-ui-separator.md) for its geometry and semantics. The [registry](registry/components.json) tracks implementation and acceptance separately. See the [Batch 01A decisions](audit/batch-01a/OWNER_DECISIONS.md) for the canonical Button replacement and centered loading composition and [Batch 01B interpretations](audit/batch-01b/OWNER_DECISIONS.md) for Text and Separator.
