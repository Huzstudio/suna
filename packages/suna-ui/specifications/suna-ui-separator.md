# Suna UI Separator v1

## Purpose and public API

`Separator` is a one-element divider for a layout or semantic boundary. It does not measure its parent, add space, resize a panel, or implement a splitter.

```tsx
import { Separator } from "@payhuz/suna-ui";
import "@payhuz/suna-ui/separator.css";

<Separator orientation="horizontal" variant="default" />;
```

`Separator` is also available from `@payhuz/suna-ui/separator`. Its stylesheet is `@payhuz/suna-ui/separator.css`; the aggregate stylesheet is `@payhuz/suna-ui/styles.css`.

```ts
type SeparatorOrientation = "horizontal" | "vertical";
type SeparatorVariant = "subtle" | "default" | "strong";

type SeparatorProps =
  Omit<React.ComponentPropsWithRef<"div">,
    "aria-hidden" | "aria-orientation" | "children" | "role" | "tabIndex">
  & {
    orientation?: SeparatorOrientation;
    variant?: SeparatorVariant;
    decorative?: boolean;
    children?: never;
  };
```

The implementation owns `role`, `aria-hidden`, `aria-orientation`, and keyboard focus behavior. The ref is `HTMLDivElement`. Native `div` attributes such as `id`, `className`, `title`, and applicable ARIA naming attributes remain supported. Children, an arbitrary role, orientation overrides, `aria-hidden` overrides, and `tabIndex` are not part of the API.

Defaults are horizontal, default variant, and decorative. A decorative separator has `aria-hidden="true"`, no role, and no focusability. A non-decorative separator has `role="separator"`, `aria-orientation` equal to the requested orientation, no `aria-hidden`, and no focusability.

## Canonical visual mapping

The canonical JSON width source paths are `semantic.border.divider.{subtle,default,strong}.width-px`; the generated CSS compatibility names retain the existing `--suna-primitive-border-divider-*-width-px` spelling. All three divider thickness tokens are 1px. Colors are:

| `variant` | Width token | Light color token and value | Dark color token and value |
| --- | --- | --- | --- |
| `subtle` | `semantic.border.divider.subtle.width-px` · 1px | `semantic.color.light.border.subtle` · `#F0F0F0` | `semantic.color.dark.border.subtle` · `#262626` |
| `default` | `semantic.border.divider.default.width-px` · 1px | `semantic.color.light.border.default` · `#E5E5E5` | `semantic.color.dark.border.default` · `#333333` |
| `strong` | `semantic.border.divider.strong.width-px` · 1px | `semantic.color.light.border.strong` · `#D4D4D4` | `semantic.color.dark.border.strong` · `#525252` |

The implementation uses those generated width compatibility variables and the existing `--suna-semantic-color-{light,dark}-border-*` values. It adds no color or thickness token. Border color and its background context determine non-text contrast; a decorative divider's visual contrast and an essential non-text boundary's contrast are separate questions.

## Layout and CSS

The component is one `div`, with no wrapper, implicit margin, padding, or fixed vertical height. Logical borders are used. `box-sizing: border-box` and `flex-shrink: 0` preserve the token thickness. Horizontal orientation fills the available inline dimension and paints one block-start border. Vertical orientation paints one inline-start border, uses `block-size: 100%`, and stretches across the parent cross axis. A definite parent block size supports the 100% dimension; a flex or grid parent may supply available cross-axis space through stretch alignment. In ordinary document flow, the parent must establish a usable block size for a vertical divider. The component does not invent one.

Rules use the canonical layer prelude during distribution and `@layer suna.components`, scoped `data-suna-component="separator"` selectors, and low-specificity `:where()` selectors. Component styles are separately importable and are included in deterministic aggregate CSS. No global reset, injection, Tailwind, CSS-in-JS, arbitrary custom property hook, client directive, React state, effect, event handler, runtime measurement, or dependency is added.

## Accessibility

Decorative separators are removed from the accessibility tree and carry no separator role. Non-decorative separators expose the native separator role and the correct orientation. Neither form is focusable or an interactive widget. A separator that conveys essential information must be checked against the relevant non-text contrast requirement in each supported background context; decorative border contrast alone does not establish that requirement.

## Acceptance

Acceptance requires root/granular JavaScript and CSS imports, strict ref and native prop typing, rejection of conflicting role/orientation/focus attributes, server rendering without a client boundary, and the full 24-case reference matrix: two themes × two orientations × three variants × two decorative states. Browser evidence checks 1px geometry, horizontal and vertical sizing, flex/grid/document flow, no shrinking or implicit spacing, RTL, theme switching, forced colors, and 320 CSS px and enlarged-text reflow. Coverage, packed consumer, security, performance, reproducibility, existing Button/IconButton, and full repository gates follow the permanent Suna quality contract.
