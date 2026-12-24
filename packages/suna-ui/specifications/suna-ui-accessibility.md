# Suna UI — Accessibility

**Payhuz Design System · UI 05/09 · v1.0 Draft**

Status: proposed specification, pending owner approval and repository verification. Existing canonical Tokens, Themes and Icons contracts take precedence. No implementation or release authorization is granted.

## 1. Accessibility Foundation
Target WCAG 2.2 A and AA for applicable components and integrated user journeys; pursue AAA where practical. Follow WAI-ARIA 1.2 and APG patterns, prioritize native HTML, and require keyboard, screen reader, reduced-motion, forced-colors and RTL support. Automated checks alone do not establish WCAG conformance.

## 2. Accessibility Architecture
Tokens supply contrast, focus, motion and typography values; Themes resolves modes and fonts; internal primitives coordinate focus, live regions and roving focus; UI owns semantics and interaction; applications own accessible content and complete financial workflows.

## 3. Semantic HTML
Prefer button, anchor, input, textarea, native checkbox/radio, label, table, headings, nav, progress, dialog and hr where appropriate. Use custom ARIA patterns only when necessary. Never substitute a clickable div for a native button without justification and equivalent behavior.

## 4. Color Contrast
| Content | Minimum / target |
|---|---|
| Normal text | 4.5:1 |
| Large text | 3:1 |
| Required UI boundaries and meaningful graphics | 3:1 |
| Focus indicators | 3:1 design target |
| AAA normal text | 7:1 target |

Evaluate actual rendered foreground/background pairs, including opacity and state combinations, in both themes. Document applicable WCAG exceptions. Reassess the 18 conditional decorative-border findings from Tokens in their actual component context.

## 5. Keyboard Navigation
Support Tab and Shift+Tab, Enter, Space, Escape, arrows and Home/End according to each component's native semantics or APG pattern. Never impose identical keyboard shortcuts on every component. All interactive functionality must be keyboard accessible.

## 6. Component Keyboard Matrix
| Component | Keyboard behavior |
|---|---|
| Button | Enter, Space |
| Link | Enter |
| Checkbox | Space |
| Switch | Space; Enter where appropriate |
| RadioGroup | Arrows, Space |
| Tabs | Arrows, Home/End, activation |
| Select | Native or custom pattern |
| Combobox | Arrows, Enter, Escape |
| DropdownMenu | Arrows, Enter, Escape, Home/End |
| Dialog | Tab, Shift+Tab, Escape |
| Accordion | Enter, Space |
| Slider | Arrows, Home/End |
| DatePicker | Calendar grid navigation |
| DataTable | Native table or appropriate interactive grid |
| Tooltip | Focus, Escape |

Do not use role=grid for a purely informational table.

## 7. Focus Management
Maintain logical focus order, visible focus, modal containment and restoration. Prohibit positive tabindex and unintended traps. Avoid unexpected autofocus. Prevent focus clipping and obscuration by sticky elements or overlays. Preserve focus on theme and variant changes. Respect native disabled semantics.

## 8. Focus Indicator Design
Proposed width and offset: 2 CSS px each, subject to canonical token verification. Use canonical focus colors and :focus-visible; verify light, dark and forced-colors modes. Pointer interaction may omit the ring when appropriate, but keyboard focus must remain visible. Do not remove native outlines without an accessible replacement.

## 9. Accessible Names
Every interactive control requires an accessible name. Prefer visible labels and native associations. Icon-only controls require aria-label or aria-labelledby; tooltip alone is not the naming contract. Ensure visible label text is included in the accessible name where applicable.

```tsx
<IconButton aria-label="Settings" icon={<SettingsOutline />} />
```

## 10. ARIA Architecture
Use aria-label/labelledby/describedby for naming and description; expanded/controls for disclosure; selected/checked/pressed for selection; invalid/required for validation; disabled/busy/current/modal/live/hidden only where appropriate. Keep ARIA synchronized with actual state and supported roles. Do not contradict native semantics or hide focusable content from assistive technology.

## 11. Screen Reader Support
| Assistive technology | Platform | Proposed scope |
|---|---|---|
| VoiceOver | macOS Safari | Mandatory |
| NVDA | Windows Firefox or Chrome | Mandatory desktop scope |
| VoiceOver | iOS Safari | Mobile verification |
| TalkBack | Android Chrome | Mobile verification |
| Narrator | Windows | Additional |
| JAWS | Windows | Where available |

Verify names, roles, states, descriptions and announcements in real sessions. Exact spoken wording varies by platform and locale. Accessibility-tree snapshots are not substitutes for manual AT evidence.

## 12. Form Accessibility
Associate labels, descriptions and errors programmatically. Expose required and invalid states. Never rely on placeholder-only labels or color-only errors. Preserve native form submission, reset and validation semantics where applicable.

```tsx
<Field>
  <Label htmlFor="email">Email address</Label>
  <Input id="email" type="email" required aria-invalid={true}
    aria-describedby="email-help email-error" />
  <Field.Description id="email-help">Used for account notifications.</Field.Description>
  <Field.Error id="email-error">Enter a valid email address.</Field.Error>
</Field>
```

Illustrative API only; final component contracts require verification.

## 13. Touch Target Sizes
Minimum target: 24 × 24 CSS px or applicable WCAG 2.5.8 exception. Preferred touch target: 44 × 44 CSS px. Proposed default control height: 40 px; large: 48 px. Separate icon dimensions from hit area; expanded targets must not overlap neighboring controls. Document exceptions.

## 14. Color-independent Communication
Use text, icons, shapes or patterns in addition to color for validation, selection, status and charts. Financial statuses such as succeeded, pending, failed, processing and unknown must be distinguishable without color.

## 15. Reduced Motion
Honor prefers-reduced-motion. Reduce or remove hover transitions, dialog/popover/toast entrance effects and decorative motion. Replace skeleton shimmer with static content and provide a static loading indicator or equivalent text when needed. Preserve functionality and status announcements. Theme transitions remain owned by Themes.

## 16. Forced Colors and High Contrast
Support system colors and preserve boundaries, focus, selection, disabled and error distinctions. Use forced-color-adjust: none only for documented, tested exceptions.

```css
@media (forced-colors: active) {
  .suna-button { border-color: ButtonText; }
  .suna-button:focus-visible { outline-color: Highlight; }
}
```

## 17. Overlay Accessibility
Require accessible title, appropriate description and initial focus, modal focus containment, background interaction prevention, Escape behavior, focus restoration, scroll management and accessible portals. Verify nested overlays and scoped themes. For irreversible actions, consider initial focus on the least destructive action. Non-modal popovers and tooltips must not introduce unnecessary traps.

## 18. Live Regions and Announcements
Use role=status for nonurgent processing/completion, role=alert for urgent errors, polite announcements for relevant search updates, aria-busy for busy regions and progress semantics for progress. Associate field errors directly. Avoid duplicate announcements, unnecessary assertive messages and noisy background refreshes. Localize announcement text.

## 19. Zoom, Reflow and Text Scaling
Verify 200% text resizing, 400% browser zoom, 320 CSS px reflow, long translations and absence of unnecessary horizontal overflow. Document applicable two-dimensional layout exceptions, such as data tables. Actual browser tests are required; mockups are insufficient.

## 20. Text Spacing
Verify no loss of content or functionality with line height 1.5 times font size, paragraph spacing 2 times font size, letter spacing 0.12 times font size and word spacing 0.16 times font size. Prefer minimum block sizes where fixed heights would clip content.

## 21. Internationalization and RTL
Localize labels, errors and announcements. Support locale-aware currency/date formatting, logical CSS properties, LTR/RTL and mixed-direction content. Test English, Turkish, Russian and an RTL locale such as Arabic. Preserve Themes font fallback for unsupported Cyrillic glyphs and TRY/RUB symbols.

## 22. Icon Accessibility
Hide decorative icons from AT; provide accessible names for meaningful standalone icons and icon-only buttons. Pair status icons with text and loading icons with appropriate status descriptions. Mirror only directional icons where appropriate. Verify existing Suna Icons API; do not duplicate icon infrastructure.

## 23. Financial Accessibility
Require readable exact amounts, clear currency identification, understandable errors, color-independent statuses, accessible confirmation and loading announcements. Prevent duplicate activation at UI level without replacing backend idempotency. Never present unknown status as success. Applications must implement applicable WCAG 3.3.4 error prevention through reversibility, checking or review/confirmation, and accessible authentication. UI does not execute financial business logic.

## 24. Accessible Data Visualization
If charts enter v1 scope, require accessible summaries, data-table alternatives, appropriate keyboard access, contrast, labels, markers and line patterns. Do not distinguish series solely by color. Chart library selection remains open.

## 25. Accessibility Testing Architecture
Use existing pinned Vitest, Testing Library, axe-core and Playwright tooling where available. Cover unit semantics, browser interaction, keyboard behavior, rendered contrast, visual regression, real AT, forced colors, zoom/reflow and touch interaction. New dependencies require approval.

## 26. Browser and Assistive Technology Matrix
| Platform | Browser / AT | Verification |
|---|---|---|
| macOS ARM64 | Chromium, Firefox, Playwright WebKit | Automated |
| macOS ARM64 | Genuine Safari | Manual/browser |
| macOS ARM64 | Safari + VoiceOver | Manual AT |
| Windows AMD64 | Chrome/Edge | Native |
| Windows AMD64 | Firefox + NVDA | Manual AT |
| Windows AMD64 | Forced colors | Native |
| iOS | Safari + VoiceOver | Mobile AT |
| Android | Chrome + TalkBack | Mobile AT |

Playwright WebKit is not genuine Safari. Existing genuine Safari, real assistive technology and native AMD64 release blockers remain mandatory and NOT RUN until evidence establishes otherwise. Additional mobile scope requires owner confirmation.

## 27. Accessibility Quality Gates
Require zero confirmed applicable A/AA violations, unresolved axe violations, unnamed controls, invalid ARIA contracts, unintended keyboard traps, missing focus indicators, required contrast failures, unapproved target-size failures, automated test failures and undocumented exceptions. Require 100% coverage of identified critical keyboard behaviors and accessibility branches. Record PASS, FAIL, NOT RUN, NOT APPLICABLE and justified UNSUPPORTED separately; never count skipped tests as passed.

## 28. Component Accessibility Acceptance
- [ ] Native semantic HTML
- [ ] Accessible names
- [ ] ARIA relationships
- [ ] Keyboard navigation
- [ ] Focus visibility
- [ ] Focus restoration
- [ ] Light contrast
- [ ] Dark contrast
- [ ] Color-independent states
- [ ] Touch targets
- [ ] Reduced motion
- [ ] Forced colors
- [ ] 200% text scaling
- [ ] 400% zoom and reflow
- [ ] Text spacing overrides
- [ ] RTL behavior
- [ ] Live regions
- [ ] Automated axe checks
- [ ] Manual AT evidence
- [ ] Accessibility documentation

Evaluate applicable criteria per component; document nonapplicability and unresolved release requirements.

## 29. Accessibility Audit Evidence
Proposed files under packages/suna-ui/audit/:

- accessibility-requirements.md
- accessibility-matrix.md
- contrast-report.json
- keyboard-navigation.md
- screen-reader-verification.md
- forced-colors-verification.md
- zoom-reflow-verification.md
- accessibility-exceptions.md
- independent-accessibility-audit.md

Record component/version, OS, browser, AT, scenario, expected and observed results, evidence and acceptance status. Separate merge acceptance from release acceptance. Preserve existing release blockers; no production authorization is granted.

## 30. Accessibility Constraints
Prohibit removal of keyboard focus, mouse-only interaction, color-only communication, unnamed controls, invalid ARIA, positive tabindex, unintended traps, inaccessible custom controls, unnecessary announcements, placeholder-only labels, hidden essential information, silent accessibility degradation, fabricated manual evidence and unsupported conformance claims.

## Decision Status
Draft 05/09. Proposed WCAG acceptance policy, keyboard and AT matrices, focus design, financial accessibility and quality gates require approval. Exact focus token mappings, test environment availability and mobile AT scope remain unverified. No repository changes were made. Suna Themes release and Payhuz production remain NO-GO. Next: suna-ui-component-inventory.md.
