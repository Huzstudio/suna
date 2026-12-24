# Suna Theme Accessibility

Payhuz Design System — Themes 09/12 — v1.0 Draft

## 1. Scope and principles

Target WCAG 2.2 Level AA across light, dark, system and nested theme scopes. AAA is aspirational. Theme compliance alone does not establish application compliance. Preserve keyboard access, visible focus, readable content, user preferences and financial workflow state. RTL compatibility is supported; separate high-contrast palettes are deferred.

## 2. Contrast requirements

| Content | Minimum ratio |
|---|---:|
| Normal text AA | 4.5:1 |
| Large text AA | 3:1 |
| Normal text AAA | 7:1 |
| Large text AAA | 4.5:1 |
| Essential UI boundaries, meaningful icons and graphical objects | 3:1 |
| Inactive controls | WCAG exemption where applicable |

Large text means at least 18 pt (24 CSS px) regular or 14 pt (approximately 18.67 CSS px) bold. Calculate WCAG relative luminance using linearized sRGB and `(Llighter + 0.05)/(Ldarker + 0.05)`. Do not round ratios upward for acceptance. Composite alpha colors against their actual backgrounds before measuring. Evaluate gradients and varying backgrounds at relevant worst-case points.

## 3. Semantic contrast matrix

Validate primary, secondary, muted and placeholder text against their actual background or surface; on-brand text against brand solid; status and payment foreground against corresponding backgrounds; links against surrounding surfaces. Normal text requires 4.5:1. Essential icons, control boundaries and graphical objects require 3:1 against relevant adjacent colors. Focus indicators target 3:1. Check hover, active, selected and focus states in both modes and nested scopes. Links must not rely on color alone. Disabled exemptions do not apply to ordinary muted text or read-only content merely because it looks disabled.

These roles are conceptual, not new canonical token names. Consume the generated suna-tokens contract and maintain traceability for every tested pair. Do not invent or silently change palette values. Report failures for owner approval.

## 4. Focus indicators

Use `:focus-visible` with an accessible fallback where needed. Proposed design target: 2px outline, 2px offset and 3:1 contrast. These measurements are Suna design proposals, not universal AA mandates. An equivalent visible indicator is acceptable. Prevent clipping and obscuration; do not remove focus without replacement. Preserve focus on theme changes.

```css
:where(.suna-interactive):focus-visible {
  outline: var(--suna-focus-width) solid var(--suna-color-focus-ring);
  outline-offset: var(--suna-focus-offset);
}
```

Variable names are illustrative and require canonical token verification.

## 5. Forced colors and contrast preferences

Respect browser forced colors and keep `forced-color-adjust: auto` unless a documented, tested exception is necessary. Use Canvas, CanvasText, ButtonFace, ButtonText, Highlight, HighlightText, GrayText and LinkText where appropriate. Do not rely solely on shadows for focus or essential boundaries.

```css
@media (forced-colors: active) {
  :where(.suna-interactive):focus-visible { outline-color: Highlight; }
  :where(.suna-control) { border-color: ButtonText; }
  :where(.suna-disabled) { color: GrayText; }
}
```

Support validated prefers-contrast enhancements without overriding forced colors. Separate high-contrast light/dark palettes are future extensions; contrast preference should remain orthogonal to color mode.

## 6. Financial status accessibility

Use meaningful text and, where useful, distinct icons alongside semantic colors. Candidate statuses: succeeded, pending, processing, failed, refunded, disputed, cancelled. Verify actual names against backend contracts. General status and payment semantics remain separate. Positive and negative movements use signs and descriptions, not just red/green. Announce meaningful asynchronous payment outcomes with appropriate status or alert semantics without duplicate announcements. Preserve financial state during theme changes.

## 7. Charts

Use labels, patterns or shapes in addition to color to distinguish series. Essential graphical objects target 3:1 against relevant adjacent colors; normal labels require 4.5:1. Provide accessible summaries and detailed tables where appropriate, keyboard-accessible interactive data and tooltips, and signed positive/negative values. Test color vision deficiencies and both modes; simulation alone is insufficient.

## 8. Reduced motion

System reduced-motion preference overrides decorative transition settings. Theme switching becomes instant; disable decorative parallax, scaling, crossfades and animated skeletons or provide static alternatives. Preserve accessible loading, progress and status feedback. Cancel ongoing decorative transitions if preference changes. Use canonical motion tokens and avoid global animation resets.

## 9. Typography, resizing and reflow

Support 200% text resizing and reflow at 320 CSS px equivalent (subject to WCAG exceptions for genuinely two-dimensional content). Prevent loss of essential content or functionality. Test user overrides: line height 1.5 times font size, paragraph spacing 2 times font size, letter spacing 0.12 times font size and word spacing 0.16 times font size. Verify Google Sans Flex and Google Sans Code fallback behavior; recommend tabular numerals for aligned financial amounts. Font loading failures must not prevent reading.

## 10. Keyboard and interaction

Maintain logical Tab and Shift+Tab navigation, appropriate Enter/Space activation and Escape dismissal, managed dialog focus and restoration. Avoid keyboard traps. Meet WCAG 2.2 AA target size of 24 by 24 CSS px or applicable exceptions; recommend 44 by 44 CSS px touch targets. Preserve focus, forms, dialogs, scroll and payment state during theme changes.

## 11. Screen readers

Use native radio groups or equivalent accessible controls for appearance selection, with labels, current checked state and keyboard behavior connected to the provider. Decorative icons should not duplicate accessible names. Use appropriate live regions for meaningful asynchronous results, not unnecessary announcements for every visual change.

## 12. Ownership

- suna-tokens: canonical values and semantic contrast pairs.
- suna-themes: mode contrast, CSS inheritance, forced colors and motion behavior.
- suna-icons: decorative and meaningful icon contracts.
- suna-ui: component semantics, keyboard, focus and ARIA.
- Applications: content, workflows and application-level compliance.

## 13. Testing

Use automated contrast tests, axe-core and Playwright where compatible with existing tooling. Test keyboard navigation, VoiceOver/Safari, NVDA/Windows, forced colors, reduced motion, zoom/reflow, text spacing, chart alternatives and color vision simulation. Include manual review of criteria automation cannot verify. Test nested scopes, portals, interaction states and theme switching during ongoing workflows. Testing dependencies must not become production runtime dependencies.

## 14. Acceptance criteria

- All required semantic contrast pairs pass in both modes and applicable scopes.
- Visible focus, keyboard access, forced colors and reduced motion are verified.
- Financial states and charts convey information without color alone.
- Text resizing, spacing and reflow preserve essential content and functionality.
- Theme changes preserve user and transaction state.
- Automated and manual evidence is recorded; untested criteria are not reported as passing.
- Palette changes require owner approval; unresolved failures block accessibility acceptance.

## 15. Open decisions and limitations

Focus dimensions, test tooling and candidate semantic roles are proposals. Verify actual token names, values, backend statuses and browser support during implementation. No implementation, contrast audit of the actual palette, or WCAG conformance certification has been performed by this specification. Production readiness is not established.
