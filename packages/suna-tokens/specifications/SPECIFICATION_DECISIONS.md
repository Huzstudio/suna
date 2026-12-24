# Suna Tokens specification decisions

This record explains technical normalization between the original design references and the canonical package source. It does not replace or edit the 11 owner-authored Markdown specifications.

## Authority and format

- `tokens/canonical.tokens.json` is the DTCG Format Module 2025.10 source for normative tokens and the documented Payhuz extension records.
- `tokens/legacy.tokens.json` is a separate DTCG source for pre-existing public API compatibility. Legacy values are deprecated and are not normative Suna design tokens.
- Build and validation scripts read the JSON sources only. They do not parse the original Markdown files.
- `specifications/` retains the original design references byte-for-byte. This document and generated `coverage.json` record transfer decisions and traceability.

Every normative token is stored directly as a typed DTCG token in `canonical.tokens.json`; validation requires the DTCG leaf set to match the canonical token set and checks each source mapping against its token value. The versioned `payhuz.specificationTables` extension preserves exact owner-supplied table cells and row order for traceability and audit checks. It cannot add a token or replace a DTCG value during generation. Responsive matrices, Figma collection notes and behavior guidance remain extension/coverage records where one DTCG token cannot express them. No generator reads Markdown as input.

The two Font Family table rows are normalized to two `fontFamily` tokens with ordered family and fallback values. Their four table cells are represented within those standard DTCG array values and source provenance. Separate dotted paths for `font-family` and `fallback` would collide with the DTCG token node at the parent path, so they are not emitted as additional tokens. Coverage maps both source rows to their composite token.

## DTCG extensions

DTCG 2025.10 directly models color, dimension, duration, number, font family/weight, cubic Bézier, border, shadow, transition and typography values. The `payhuz` extension records source provenance and audit cells, responsive mode matrices, Figma collection/mode assignments, exact source units, candidate font axes and accessibility/future-component guidance where the core token shape does not express the source data. Extension records have a versioned schema and are validated before generation.

Semantic typography composite values use the DTCG `typography` type. Its `lineHeight` subvalue is the exact source pixel line-height divided by the source font size; the exact absolute pixel value is retained in `payhuz.absoluteLineHeight` and is used for CSS generation. This preserves the specified rendered line-height without treating a pixel value as a DTCG multiplier.

Source typography letter spacing is specified as a percentage of font size. DTCG typography letter spacing is a dimension, so the generator calculates `fontSize × percentage` in px and retains the original percentage in `payhuz.sourceLetterSpacing`. This produces an equivalent CSS length without changing the design value. Opacity percentages are represented as unitless DTCG numbers in the 0–1 interval; responsive layout dimensions are emitted as px where the specification's layout tables provide pixel values, while grid counts and column spans remain unitless numbers.

Numeric `px` and `rem` source columns remain DTCG dimensions in their stated units; the generator validates their arithmetic equivalence at a 16 px root without rewriting the source unit. This preserves both source representations and avoids relabelling a rem value as px.

HEX table colors are converted to DTCG `color` objects in sRGB with normalized components. Six-digit HEX is retained in `$value.hex`; eight-digit HEX becomes its six-digit fallback plus the exact alpha component, while the exact source HEX remains in provenance. This follows the DTCG Color Module fallback syntax and preserves the same rendered color in CSS.

Responsive values are stored as explicit mode records and emitted as build-time media-query declarations. Breakpoint values are literal CSS media-query values; they are never emitted as custom properties inside a media query condition.

Colors missing from the named primitive ramps use `primitive.color.extended.hex.<lowercase-hex>` names. This is a value-addressed technical identifier; the source HEX is unchanged, and human-facing semantic tokens alias it. Exact repeated colors share one primitive.

## Approved decisions

- Brand primitive colors are shared between modes. Brand foreground, semantic link, focus and interaction tokens use their separately specified Light/Dark values. No missing theme value is fabricated.
- The eight chart colors are shared unchanged by Light and Dark. Each mode explicitly aliases the same primitive chart token.
- General status and payment status remain separate public semantic names even where their meanings are related or values match.
- The opacity specification's `state-layer/brand` values resolve to `foreground/link` because the exact specified Light/Dark values match that semantic token in both modes.
- The default Button elevation mapping uses `shadow/2xs`. Existing component-specific shadow rows remain as specified; this library does not impose a shadow on every button variant.
- Reduced-motion variants set decorative semantic motion duration and delay to `0ms`, scale to `1`, translate to `0px`, rotate to `0deg`, and easing to linear. Parallax and decorative repeated animation are disabled. Functional loading/progress state and financial status feedback remain available; no global animation reset is emitted.
- The legacy layer preserves exact old token values and names, marks them deprecated, and keeps them separate from normative token counts. Removal requires a future consumer migration.

The original Z-index §9 row is retained verbatim in the specification. Its Button elevation `shadow/xs` cell is normalized to `shadow/2xs` through a source-addressed extension record. The change is scoped to that generic Button elevation row; named component variant shadow rows remain unchanged.

## Guidance retained outside token values

Component behavior descriptions, example snippets, playgrounds, device test frames, unverified font-axis ranges, Figma interaction instructions, contrast targets and unverified compatibility claims remain in their source documents and the coverage manifest. They are not promoted into invented runtime values. The `continuous` semantic motion token is preserved in reduced-motion output because the specification does not classify it as decorative and it may serve functional loading/progress feedback. Figma data is an integration-oriented mapping only; no real Figma import/export test has been performed.

## Accessibility findings requiring design review

The generated WCAG 2.2 AA report evaluates 126 named foreground/background or control-boundary pairs. It records 92 passing pairs and 34 below-threshold pairs. These results do not certify every possible rendered component combination.

- Four Light payment foregrounds fall below 4.5:1 on the default surface: succeeded 3.30:1, pending 3.19:1, authorized 3.74:1 and disputed 3.56:1. Existing palette candidates are `primitive.color.green.700` (`#15803D`, 5.02:1), `primitive.color.extended.hex.a16207` (`#A16207`, 4.92:1), `primitive.color.teal.700` (`#0F766E`, 5.47:1) and `primitive.color.orange.700` (`#C2410C`, 5.18:1), respectively. Payment semantic names can remain independent if any candidate is approved; no payment token currently points to these candidates.
- Eighteen identifying control-boundary checks fall below 3:1: default, subtle and strong borders on canvas, default background and default surface in both modes. `primitive.color.neutral.500` (`#737373`) is an existing palette candidate with at least 3.78:1 across the selected Light and Dark backgrounds. It can improve an identifying boundary if approved, but using one shade for every border role would remove their specified visual hierarchy; the report does not silently replace those roles.
- Twelve Light chart-mark checks fall below 3:1: chart 02, 04, 06 and 07 on canvas, default background and default surface. Existing same-hue palette candidates `primitive.color.teal.600` (`#0D9488`), `primitive.color.amber.600` (`#D97706`), `primitive.color.cyan.600` (`#0891B2`) and `primitive.color.orange.600` (`#EA580C`) have at least 3:1 against each selected Light and Dark surface. This is only a contrast proposal; chart colors remain shared between modes and unchanged until approval. The report's pairwise chart figure is a luminance-only diagnostic, not a color-vision or perceptual-difference test.

These candidates are existing palette values, not approved design changes. Disabled appearance is excluded from normal text-contrast failures under the inactive-component exception. Focus-indicator pairs pass the selected checks. Status and payment status retain separate semantic roles throughout the report.

## Owner-approved accessibility remediation

The owner approved four Light payment foreground overrides and four Light chart overrides. Their source locations, previous and approved values, palette targets, theme and reason are recorded in `$extensions.payhuz.accessibilityOverrides`. Dark counterparts retain the original mappings. Chart roles use theme-aware aliases into the shared primitive palette. This supersedes the earlier shared-mode decision for the four affected chart roles.

The new `semantic.color.light.border.interactive` and `semantic.color.dark.border.interactive` both alias `primitive.color.neutral.500`. Use this semantic role for an active control boundary when the boundary is needed to identify that control or its state. Preserve subtle, default and strong roles for decorative use as appropriate. Existing component mappings, focus indicators and disabled styles retain their original values. [Accessibility remediation results](../audit/ACCESSIBILITY_REMEDIATION.md)

This approval preserves the source bytes. The verifier rejects a changed source cell, incorrectly mapped alias, stale original value, or additional override. Existing values outside the approved changes are checked against the pre-remediation resolved baseline.
