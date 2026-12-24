# Suna UI Text v1

## Purpose

`Text` is a small semantic HTML and typography primitive. It uses canonical Suna Tokens and Themes values, works without application business logic, and remains compatible with React Server Components. It does not format or calculate financial values.

## Public API

```tsx
import { Text } from "@payhuz/suna-ui";
import "@payhuz/suna-ui/text.css";

<Text as="p" size="md" color="secondary">
  Supporting copy
</Text>;
```

`Text` is also available from `@payhuz/suna-ui/text`. Its CSS is available from `@payhuz/suna-ui/text.css`; the package aggregate is `@payhuz/suna-ui/styles.css`.

```ts
type TextElement =
  | "span" | "p" | "div"
  | "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
  | "strong" | "em" | "small";

type TextSize =
  | "xs" | "sm" | "md" | "lg"
  | "display-xl" | "display-lg" | "display-md" | "display-sm"
  | "heading-h1" | "heading-h2" | "heading-h3"
  | "heading-h4" | "heading-h5" | "heading-h6"
  | "label-lg" | "label-md" | "label-sm" | "label-xs"
  | "caption-lg" | "caption-md" | "caption-sm"
  | "code-lg" | "code-md" | "code-sm" | "code-xs";

type TextWeight =
  | "thin" | "extralight" | "light" | "regular" | "medium"
  | "semibold" | "bold" | "extrabold" | "black";

type TextColor =
  | "default" | "secondary" | "muted" | "inverse" | "brand"
  | "success" | "warning" | "danger" | "info";

type TextFamily = "sans" | "mono";
type TextAlign = "start" | "center" | "end" | "justify";
type TextWrap = "wrap" | "nowrap" | "balance" | "pretty";

type TextProps<E extends TextElement = "span"> = {
  as?: E;
  size?: TextSize;
  weight?: TextWeight;
  color?: TextColor;
  family?: TextFamily;
  align?: TextAlign;
  truncate?: boolean;
  lineClamp?: number;
  tabularNums?: boolean;
  wrap?: TextWrap;
  children?: React.ReactNode;
} & React.ComponentPropsWithRef<E>;
```

The published declarations refine the last type so native prop collisions are omitted and truncation combinations are mutually exclusive. `as` defaults to `span`; refs and native attributes follow the selected intrinsic element. No component ref wrapper, client directive, component state, effect or browser initialization is used. Native heading levels are chosen only with `as`; `size` never changes the element or role.

Defaults are `as="span"`, `size="md"` (canonical Body/MD), `weight="regular"`, `color="default"`, and `family="sans"`. `align`, `wrap`, `lineClamp` are omitted, and both `truncate` and `tabularNums` are false.

## Canonical typography mapping

The following table reproduces the semantic composite values from `packages/suna-tokens/tokens/canonical.tokens.json` and `suna-typography-tokens.md`. CSS uses each listed `--suna-semantic-typography-*` composite and the matching Themes `--suna-theme-typography-*-letter-spacing` alias. `md`, `lg`, `sm`, and `xs` name the canonical Body styles; the default `md` is specifically Body/MD. The prefixed values select the other canonical style groups. No size value is inferred from the HTML element.

The `Family` and `Weight` columns record the complete source composite. The independent `family` and `weight` props supply the final rendered values: their defaults `sans` and `regular` override those two composite fields, while retaining the composite's size, line height and letter spacing. Thus `size="code-md"` uses the canonical code dimensions with the default sans family unless the caller selects `family="mono"`. This keeps the API defaults explicit and tests both font families across every size.

| `size` | Canonical token | Family | Size | Weight | Line height | Letter spacing |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| `display-xl` | `semantic.typography.display.xl` | Google Sans Flex | 64px | 600 | 72px | -4% |
| `display-lg` | `semantic.typography.display.lg` | Google Sans Flex | 48px | 600 | 56px | -3% |
| `display-md` | `semantic.typography.display.md` | Google Sans Flex | 40px | 600 | 48px | -2% |
| `display-sm` | `semantic.typography.display.sm` | Google Sans Flex | 32px | 600 | 40px | -2% |
| `heading-h1` | `semantic.typography.heading.h1` | Google Sans Flex | 32px | 600 | 40px | -2% |
| `heading-h2` | `semantic.typography.heading.h2` | Google Sans Flex | 28px | 600 | 36px | -2% |
| `heading-h3` | `semantic.typography.heading.h3` | Google Sans Flex | 24px | 600 | 32px | -1% |
| `heading-h4` | `semantic.typography.heading.h4` | Google Sans Flex | 20px | 600 | 28px | -1% |
| `heading-h5` | `semantic.typography.heading.h5` | Google Sans Flex | 18px | 600 | 24px | 0% |
| `heading-h6` | `semantic.typography.heading.h6` | Google Sans Flex | 16px | 600 | 24px | 0% |
| `lg` | `semantic.typography.body.lg` | Google Sans Flex | 18px | 400 | 28px | 0% |
| `md` | `semantic.typography.body.md` | Google Sans Flex | 16px | 400 | 24px | 0% |
| `sm` | `semantic.typography.body.sm` | Google Sans Flex | 14px | 400 | 20px | 0% |
| `xs` | `semantic.typography.body.xs` | Google Sans Flex | 12px | 400 | 16px | 0% |
| `label-lg` | `semantic.typography.label.lg` | Google Sans Flex | 16px | 500 | 24px | 0% |
| `label-md` | `semantic.typography.label.md` | Google Sans Flex | 14px | 500 | 20px | 0% |
| `label-sm` | `semantic.typography.label.sm` | Google Sans Flex | 12px | 500 | 16px | 0% |
| `label-xs` | `semantic.typography.label.xs` | Google Sans Flex | 10px | 500 | 14px | 1% |
| `caption-lg` | `semantic.typography.caption.lg` | Google Sans Flex | 14px | 400 | 20px | 0% |
| `caption-md` | `semantic.typography.caption.md` | Google Sans Flex | 12px | 400 | 16px | 0% |
| `caption-sm` | `semantic.typography.caption.sm` | Google Sans Flex | 10px | 400 | 14px | 1% |
| `code-lg` | `semantic.typography.code.lg` | Google Sans Code | 16px | 400 | 24px | 0% |
| `code-md` | `semantic.typography.code.md` | Google Sans Code | 14px | 400 | 20px | 0% |
| `code-sm` | `semantic.typography.code.sm` | Google Sans Code | 12px | 400 | 18px | 0% |
| `code-xs` | `semantic.typography.code.xs` | Google Sans Code | 10px | 400 | 14px | 0% |

`weight` independently selects the nine `primitive.typography.font.weight.*.weight` tokens: `thin` 100, `extralight` 200, `light` 300, `regular` 400, `medium` 500, `semibold` 600, `bold` 700, `extrabold` 800, and `black` 900. The `family` prop selects `primitive.typography.font.family.sans` (Google Sans Flex with its canonical fallback) or `.mono` (Google Sans Code with its canonical fallback), overriding only the composite's family while retaining size, line height, and letter spacing. The existing Themes package owns the font faces and fallback; this component declares or requests no font asset.

## Semantic text colors

All colors use the general semantic token paths below in both canonical themes. `danger` names the existing semantic `status.error.foreground` token. Success, warning, error, and info use the general status foreground contract, never payment-state colors.

| `color` | Light token and value | Dark token and value |
| --- | --- | --- |
| `default` | `semantic.color.light.foreground.primary` · `#171717` | `semantic.color.dark.foreground.primary` · `#FAFAFA` |
| `secondary` | `semantic.color.light.foreground.secondary` · `#525252` | `semantic.color.dark.foreground.secondary` · `#A3A3A3` |
| `muted` | `semantic.color.light.foreground.tertiary` · `#737373` | `semantic.color.dark.foreground.tertiary` · `#8C8C8C` |
| `inverse` | `semantic.color.light.foreground.inverse` · `#FFFFFF` | `semantic.color.dark.foreground.inverse` · `#171717` |
| `brand` | `semantic.color.light.foreground.link` · `#2563EB` | `semantic.color.dark.foreground.link` · `#60A5FA` |
| `success` | `semantic.color.light.status.success.foreground` · `#15803D` | `semantic.color.dark.status.success.foreground` · `#4ADE80` |
| `warning` | `semantic.color.light.status.warning.foreground` · `#92400E` | `semantic.color.dark.status.warning.foreground` · `#FBBF24` |
| `danger` | `semantic.color.light.status.error.foreground` · `#B91C1C` | `semantic.color.dark.status.error.foreground` · `#F87171` |
| `info` | `semantic.color.light.status.info.foreground` · `#1D4ED8` | `semantic.color.dark.status.info.foreground` · `#60A5FA` |

`inverse` is contextual and needs the corresponding inverse surface/background. Status and brand colors also depend on their actual background. The component makes no universal contrast claim; text contrast is evaluated in the consumer's real supported context.

## Alignment and wrapping

`align` uses logical `text-align: start | center | end | justify`; it emits no alignment rule when omitted and therefore preserves inherited alignment and RTL direction. `wrap` maps to native `text-wrap: wrap | nowrap | balance | pretty`. If a browser does not implement a selected `text-wrap` value, its normal line-wrapping behavior is the safe fallback. No JavaScript estimates line breaks.

## Truncation and numeric presentation

`truncate` requests a single line with `overflow: hidden`, `text-overflow: ellipsis`, and `white-space: nowrap`. A positive safe integer `lineClamp` requests multi-line clipping using the broadly supported `display: -webkit-box`, `-webkit-box-orient: vertical`, and `-webkit-line-clamp` behavior. Firefox may serialize the computed display as `flow-root`, and WebKit may serialize the inline clamp as `line-clamp: N -webkit-legacy`; browser acceptance checks the effective clamp and rendered block height against the requested line count. The integer is passed as a native React inline style property because CSS cannot express an unbounded numeric value from a data attribute without a public custom property. This is not stylesheet injection; the normal rules remain in `text.css`.

The type contract excludes `truncate` with `lineClamp`, excludes `lineClamp` with `wrap="nowrap"`, and permits `truncate` only with omitted `wrap` or `wrap="nowrap"`. Runtime callers receive a `RangeError` for a non-positive or unsafe clamp and a `TypeError` for conflicting combinations. Text content is unchanged, remains available to accessibility APIs, and never receives an automatic `title` or tooltip. The component adds no text measurement, observer, effect, or layout-dependent script.

`tabularNums` requests the canonical `font/feature/tabular` OpenType feature through `font-variant-numeric: lining-nums tabular-nums`. The checked Google Sans Flex source and shipped subset contain both `lnum` and `tnum`; browser evidence compares all ten rendered digit advances from a financial string. Each digit is measured in a separate hidden glyph at the same layout origin, so browser-specific text-range endpoint rounding cannot mask unequal advances. Google Sans Code has no `tnum` feature. Its supported code glyphs use the monospaced design, which gives digit cells equal advances; font fallback for unsupported glyphs remains platform-dependent and is not claimed to align. No currency formatting, amount conversion, arithmetic, rounding, or coercion belongs in `Text`.

## CSS and accessibility behavior

Selectors are Suna-prefixed by `data-suna-component="text"`, low-specificity `:where()` selectors in `@layer suna.components`, and explicit component CSS exports. The component has no global heading or paragraph rules, reset, injected stylesheet, new CSS variable hook, or new dependency. It does not add an interactive role. Native names and descriptions remain available through the selected HTML element and native ARIA attributes.

Acceptance requires correct root and granular imports, strict positive/negative element and ref typing, all 25 semantic typography mappings, all nine weights and colors, both families, logical alignment, all wrapping values, deterministic truncation conflicts, tabular digit evidence, both themes, RTL, 320 CSS px reflow, 200% text enlargement and 400% zoom/reflow. Browser evidence must distinguish unsupported features and automated accessibility checks from genuine assistive technology use. Package, browser, consumer, coverage, security, performance, reproducibility, action regression, and full repository gates remain required by the permanent Suna quality contract.
