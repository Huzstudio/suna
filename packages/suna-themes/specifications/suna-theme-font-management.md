# Suna Theme Font Management

Payhuz Design System · Themes 10/12 · v1.0 Draft

## 1. Ownership and scope

`@payhuz/suna-tokens` owns canonical font families, weights, sizes, line heights and letter spacing. `@payhuz/suna-themes` owns verified font assets, font-face declarations, loading and fallback behavior. UI consumes semantic typography tokens. No duplicate typography source or runtime font compiler.

## 2. Font families and usage

| Family | Usage |
|---|---|
| Google Sans Flex | UI, headings, body, forms, navigation, tables, charts and financial amounts |
| Google Sans Code | Code, identifiers, API examples, logs and JSON |
| System UI / sans-serif | Primary fallback |
| System monospace / monospace | Code fallback |

Use tabular and lining numerals for financial amounts where supported. Do not change font metrics on light/dark switching.

## 3. Variable fonts

Prefer variable WOFF2 assets. Inspect actual OpenType metadata for supported weight ranges, styles and axes (`wght`, `wdth`, `opsz`, `GRAD`, `slnt`, `ital` and custom axes). Do not assume either font supports every axis or the full CSS 100–900 weight scale. Match canonical typography tokens. Use default width and grade unless approved; optical sizing may be automatic where supported. Do not synthesize missing styles without reviewing readability and design impact.

## 4. Source and licensing

Use official sources pinned to exact release or commit. Verify redistribution, self-hosting, modification and subsetting permissions before importing assets. Preserve copyright, license notices and reserved font name restrictions. Record source URL, version, license, source and output SHA-256, axes, styles, glyph coverage, subset ranges, tool versions and transformation parameters in a manifest. Keep original sources or reproducible acquisition instructions as licensing permits. Do not download fonts at application runtime. Stop for owner approval if licensing or provenance is unclear.

## 5. Subsetting and coverage

Proposed initial language coverage: English, Turkish and Russian. Include Latin, required Latin Extended and Cyrillic ranges; Cyrillic Extended and other scripts only as required. Verify Turkish Çç Ğğ Iı İi Öö Şş Üü, Russian Ёё and full required alphabet, combining marks, numerals, punctuation and financial symbols ₺ $ € £ ₽ ¥ − + %. Preserve required shaping, variation and OpenType tables. Validate actual glyph coverage and unicode-range declarations; provide fallback for unsupported glyphs. Avoid unnecessary overlapping downloads. Do not remove required glyphs to meet size budgets.

## 6. CSS architecture

Generate font-face declarations from verified asset metadata. Example only (filename and weight range are not verified):

```css
@font-face {
  font-family: "Google Sans Flex";
  src: url("./fonts/google-sans-flex-latin.woff2") format("woff2");
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
}
```

Generate corresponding Code declarations and accurate unicode-range descriptors for subsets. Use relative asset URLs that resolve in packed and deployed builds. Do not duplicate canonical font-family tokens. Font CSS must work without React or Next.js.

## 7. Fallbacks

Proposed sans stack: Google Sans Flex, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif. Proposed mono stack: Google Sans Code, ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace. Reconcile with canonical typography specifications. Use measured metrics for size-adjust, ascent-override, descent-override and line-gap-override where beneficial; never invent metrics. Preserve readable fallback on failed requests, blocked fonts and missing glyphs. Review synthetic bold/italic behavior and avoid where appropriate.

## 8. Loading and caching

Default font-display: swap. Never hide essential content until fonts load. Preload only critical faces/subsets with matching URL, type and CORS mode. Do not preload monospace unless critical to the first screen. Allow browser-driven loading of noncritical faces. Use content-hashed assets and immutable caching where supported by deployment. No runtime external font requests or JS font loader required. Verify CSP font-src and asset origin policies. Example preload (illustrative URL):

```html
<link rel="preload" href="/fonts/google-sans-flex-latin.woff2" as="font" type="font/woff2" crossorigin>
```

Dashboard, marketing and authentication may preload primary font; docs may additionally preload code if critical; status and playground decide per page. Avoid duplicate loading when using next/font/local; choose either application-managed font loading or package font CSS and reconcile family aliases with canonical tokens.

## 9. OpenType features

Use `font-variant-numeric: tabular-nums lining-nums` for financial amounts where supported. General typography uses proportional/default numerals. Slashed zero may be used for technical content if supported. Preserve default kerning, standard ligatures and contextual alternates unless a documented technical readability requirement warrants an override. Verify actual features; do not claim unsupported capabilities.

## 10. Public exports and structure

Proposed CSS exports: `/css` (core theme, no mandatory custom fonts), `/css/fonts` (all faces), `/css/fonts/sans`, `/css/fonts/mono`. Import only the necessary entry point; combined and individual imports must not cause duplicate asset requests. Keep CSS side-effects metadata and package asset inclusion correct.

```text
packages/suna-themes/
  assets/fonts/google-sans-flex/
  assets/fonts/google-sans-code/
  licenses/fonts/
  scripts/fonts/
  src/styles/fonts.css
  src/styles/fonts-sans.css
  src/styles/fonts-mono.css
  tests/
  dist/fonts/
```

Illustrative responsibility-based structure; avoid empty folders and unnecessary abstractions. Build deterministically and verify packed CSS URLs and asset inclusion.

## 11. Performance budgets

Proposed targets: initial primary transfer <=100 KB, initial code transfer <=80 KB, combined critical transfer <=180 KB, font-related CLS <=0.01, zero external runtime font requests, zero duplicate downloads, zero runtime conversions. Measure compressed transfer and layout behavior under cold cache and slow network. Report actual values and seek approval for tradeoffs; these are not measured results or permission to sacrifice required coverage.

## 12. Accessibility and theme behavior

Maintain text resizing, reflow, text spacing overrides and readable fallback. Test 200% text resizing and applicable 320 CSS px reflow. Preserve financial signs and symbols. Light/dark switching must not change font metrics or reload fonts. Font loading failure must not interrupt payment operations. No font-dependent hydration markup or blocking application initialization.

## 13. Acceptance criteria

- Official provenance, exact version, license permissions and checksums verified.
- Actual font axes, styles, glyphs and OpenType features inspected and documented.
- Canonical typography tokens reconciled; no unauthorized design changes.
- English, Turkish, Russian and financial symbol coverage tested.
- Deterministic asset generation and package exports verified.
- No runtime CDN dependency or duplicate font requests.
- Browser tests cover cold/warm cache, failed font loading, CSP, fallback, theme switching and SSR.
- Measure transfer size and font-related layout shift; report failures and untested cases.
- Verify font assets resolve from packed and production builds.
- Preserve license and copyright notices in distribution.

## 14. Pending decisions

Exact upstream versions, licenses, supported axes, glyph coverage, canonical token exports and measured asset sizes remain unverified. Initial language scope, independent CSS exports and performance budgets are proposals. No assets imported, implementation performed or tests executed by this specification. Do not claim compliance until evidence exists.
