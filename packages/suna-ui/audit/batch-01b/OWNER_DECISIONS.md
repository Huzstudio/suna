# Batch 01B owner-approved interpretations

The owner authorized deriving Text v1 and Separator v1 from the canonical Suna Tokens and Themes contracts. This record makes the small naming and CSS interpretations explicit; it does not authorize new token values, Figma parity claims, or later components.

## Text

- `size="md"` is the canonical `semantic.typography.body.md` composite (Body/MD: Google Sans Flex, 16px, 400, 24px line height, 0px letter spacing). `xs`, `sm`, and `lg` select the other Body composites. The remaining size names are category-prefixed names for existing Display, Heading, Label, Caption, and Code composites. The full 25-entry table is in the [Text specification](../../specifications/suna-ui-text.md#canonical-typography-mapping). HTML `as` and visual `size` are independent.
- `family="sans"` and `family="mono"` select the exact existing canonical font families. They override the font family only; size, line height, and letter spacing remain from the selected composite. Google Sans Flex has verified `lnum` and `tnum`; Google Sans Code does not. `tabularNums` requests the native feature and the mono fallback remains the font's equal-width cell design, with missing glyph fallback explicitly outside the alignment guarantee.
- The typography table records each full source composite, including its family and weight. The independent API props provide the final family and weight: their `sans` and `regular` defaults override those composite fields. This makes the stated defaults deterministic for every size, including `code-*`, and leaves the composite size, line height, and letter spacing unchanged. Browser references record source composite values separately from computed final values.
- `default`, `secondary`, `muted`, and `inverse` use the existing primary, secondary, tertiary, and inverse foreground tokens. `brand` uses the theme's link foreground. `success`, `warning`, `danger`, and `info` use general `status.success`, `status.warning`, `status.error`, and `status.info` foreground tokens. They never use `payment.*` tokens. Contrast stays conditional on the real background.
- Single-line `truncate` and positive-integer `lineClamp` are mutually exclusive. Multi-line clamp uses the native React `WebkitLineClamp` property with the stylesheet's standard `-webkit-box` rules. A clamp with `wrap="nowrap"` and truncation with non-nowrap wrap modes are rejected by types and runtime checks.
- Alignment uses logical `text-align`; wrapping uses native `text-wrap` with ordinary wrapping as the browser fallback. No JavaScript text measurement or tooltip is introduced.

## Separator

- Variants use the canonical JSON divider width paths (`semantic.border.divider.*.width-px`, each 1px), emitted under the existing `--suna-primitive-border-divider-*-width-px` CSS compatibility names, with the corresponding semantic light/dark border color token (`semantic.color.{light,dark}.border.*`). No thickness variant or new design token is introduced.
- Decorative is hidden from accessibility APIs and receives no role. Semantic mode is `role="separator"` with `aria-orientation`; role, orientation, hidden state, and focusability are component-owned.
- Vertical size is supplied by a definite parent block size or suitable flex/grid stretch. There is no fixed component height or implicit spacing.
