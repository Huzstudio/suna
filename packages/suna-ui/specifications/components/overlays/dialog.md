# Dialog — visual design specification draft

**Registry identity:** dialog · Overlays · P0 · C4 · phase 5  
**Registry specification path:** specifications/components/overlays/dialog.md  
**Grouped approval package:** O-01 Overlays and floating surfaces  
**Status:** DESIGN DRAFT — not approved, not build-ready  
**Canonical registry dependencies:** none  
**Canonical primitive candidates:** Portal, Presence, FocusScope, DismissableLayer, ScrollLock

## 1. Purpose and provenance

**APPROVED_EXISTING:** Suna Tokens/Themes/Icons provide the canonical visual source. The registry identity and listed edges are read from the observed repository snapshot. **TOKEN_RESOLVED:** candidate token values below exist in the canonical source. **OWNER_DECISION:** every component-specific visual choice in this file remains a proposal until approved against this draft’s SHA-256. The attached agent prompt package is process guidance, not design approval.

## 2. Proposed anatomy

Portal surface with title, description, body and action footer; close control is a separate named action.

**Reading order:** label/title → primary value/content → secondary context/status → actions. The exact order of optional parts follows the anatomy above. Decorative icons/rails/separators are hidden from assistive technology. Do not introduce an unlisted composition dependency; the registry dependency list above remains the only canonical graph for this draft.

## 3. Proposed sizing, spacing and type

**Sizing candidates:**

- Sizing candidate paths: component.sizing.modal.close-button.desktop (--suna-component-sizing-modal-close-button-desktop; 32), component.sizing.modal.close-button.mobile (--suna-component-sizing-modal-close-button-mobile; 40), component.sizing.modal.close-button.tablet (--suna-component-sizing-modal-close-button-tablet; 32), component.sizing.modal.padding.desktop (--suna-component-sizing-modal-padding-desktop; 24px), component.sizing.modal.padding.mobile (--suna-component-sizing-modal-padding-mobile; 16px), component.sizing.modal.padding.tablet (--suna-component-sizing-modal-padding-tablet; 24px), component.sizing.modal.radius.desktop (--suna-component-sizing-modal-radius-desktop; 24px), component.sizing.modal.radius.mobile (--suna-component-sizing-modal-radius-mobile; 0px), component.sizing.modal.radius.tablet (--suna-component-sizing-modal-radius-tablet; 24px), component.sizing.modal.width.2xl.desktop (--suna-component-sizing-modal-width-2xl-desktop; 1024px), component.sizing.modal.width.lg.desktop (--suna-component-sizing-modal-width-lg-desktop; 640px), component.sizing.modal.width.lg.tablet (--suna-component-sizing-modal-width-lg-tablet; 640px), component.sizing.modal.width.md.desktop (--suna-component-sizing-modal-width-md-desktop; 480px), component.sizing.modal.width.md.tablet (--suna-component-sizing-modal-width-md-tablet; 480px). These values are deterministic; choosing a slot and supported subset is still OWNER_DECISION.
- Radius candidate paths: component.radius.radius.component.dialog.px (--suna-component-radius-radius-component-dialog-px; 24px), component.radius.radius.component.modal.px (--suna-component-radius-radius-component-modal-px; 24px). These values are deterministic; choosing a slot and supported subset is still OWNER_DECISION.
- Border candidate paths: component.border.di-er-bile-enler.dialog.width-px (--suna-primitive-border-di-er-bile-enler-dialog-width-px; 1px), component.border.di-er-bile-enler.modal.width-px (--suna-primitive-border-di-er-bile-enler-modal-width-px; 1px). These values are deterministic; choosing a slot and supported subset is still OWNER_DECISION.

**Proposed variants (OWNER_DECISION):** sm / md / lg / xl / 2xl width tiers.

**Proposed size subset and default (OWNER_DECISION):** Default md 480px; sm 400, lg 640, xl 720 tablet / 800 desktop, 2xl 1024 desktop; mobile gutter 16, larger padding 24; radius 0 mobile / 24 larger contexts.
Use the smallest size subset that preserves legibility and the applicable target area. A visual mark and its activation area are separate measurements. Prefer 44px effective target size; meet the applicable 24px minimum or record a documented spacing exception. Use semantic spacing tokens for inside gaps and external layout rhythm; 2/4/8/12/16/24/32/48/64px are available canonical values. Do not fix width/height where content should define the shape. Any selected size, minimum size, padding, gap, hit area, truncation rule or responsive transform is an OWNER_DECISION.

Typography candidates are the canonical Suna semantic composites. Proposed role mapping for this component: primary label/content → Body/MD or Label/MD according to semantic function; supporting copy → Body/SM or Caption/MD; code/opaque identifiers → Code/MD. Preserve full composite family, size, weight, line-height and tracking. These slot assignments are proposals; see global contract for exact resolved composites.

## 4. Proposed color, border, radius and elevation

The family role proposal is: **default surface, primary/secondary foreground, default border, semantic shadow candidate; focus token for interactive descendants**. Use a quiet surface, one-pixel border candidate and one semantic elevation step; no heavy blur or glass effect.

| Slot/state | Light token → CSS variable | Light resolved value | Dark token → CSS variable | Dark resolved value | Intended role | Provenance |
|---|---|---|---|---|---|---|
| fg-primary | semantic.color.light.foreground.primary → --suna-semantic-color-light-foreground-primary | {"colorSpace":"srgb","components":[0.09019607843137255,0.09019607843137255,0.09019607843137255],"hex":"#171717"} | semantic.color.dark.foreground.primary → --suna-semantic-color-dark-foreground-primary | {"colorSpace":"srgb","components":[0.9803921568627451,0.9803921568627451,0.9803921568627451],"hex":"#fafafa"} | neutral content primary | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| fg-secondary | semantic.color.light.foreground.secondary → --suna-semantic-color-light-foreground-secondary | {"colorSpace":"srgb","components":[0.3215686274509804,0.3215686274509804,0.3215686274509804],"hex":"#525252"} | semantic.color.dark.foreground.secondary → --suna-semantic-color-dark-foreground-secondary | {"colorSpace":"srgb","components":[0.6392156862745098,0.6392156862745098,0.6392156862745098],"hex":"#a3a3a3"} | secondary content | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| fg-tertiary | semantic.color.light.foreground.tertiary → --suna-semantic-color-light-foreground-tertiary | {"colorSpace":"srgb","components":[0.45098039215686275,0.45098039215686275,0.45098039215686275],"hex":"#737373"} | semantic.color.dark.foreground.tertiary → --suna-semantic-color-dark-foreground-tertiary | {"colorSpace":"srgb","components":[0.5490196078431373,0.5490196078431373,0.5490196078431373],"hex":"#8c8c8c"} | tertiary content | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| fg-placeholder | semantic.color.light.foreground.placeholder → --suna-semantic-color-light-foreground-placeholder | {"colorSpace":"srgb","components":[0.45098039215686275,0.45098039215686275,0.45098039215686275],"hex":"#737373"} | semantic.color.dark.foreground.placeholder → --suna-semantic-color-dark-foreground-placeholder | {"colorSpace":"srgb","components":[0.5490196078431373,0.5490196078431373,0.5490196078431373],"hex":"#8c8c8c"} | placeholder | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| fg-disabled | semantic.color.light.foreground.disabled → --suna-semantic-color-light-foreground-disabled | {"colorSpace":"srgb","components":[0.6392156862745098,0.6392156862745098,0.6392156862745098],"hex":"#a3a3a3"} | semantic.color.dark.foreground.disabled → --suna-semantic-color-dark-foreground-disabled | {"colorSpace":"srgb","components":[0.3215686274509804,0.3215686274509804,0.3215686274509804],"hex":"#525252"} | disabled content | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| fg-link | semantic.color.light.foreground.link → --suna-semantic-color-light-foreground-link | {"colorSpace":"srgb","components":[0.1450980392156863,0.38823529411764707,0.9215686274509803],"hex":"#2563eb"} | semantic.color.dark.foreground.link → --suna-semantic-color-dark-foreground-link | {"colorSpace":"srgb","components":[0.3764705882352941,0.6470588235294118,0.9803921568627451],"hex":"#60a5fa"} | semantic link | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| surface-default | semantic.color.light.surface.default → --suna-semantic-color-light-surface-default | {"colorSpace":"srgb","components":[1,1,1],"hex":"#ffffff"} | semantic.color.dark.surface.default → --suna-semantic-color-dark-surface-default | {"colorSpace":"srgb","components":[0.09019607843137255,0.09019607843137255,0.09019607843137255],"hex":"#171717"} | default surface | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| surface-hover | semantic.color.light.surface.hover → --suna-semantic-color-light-surface-hover | {"colorSpace":"srgb","components":[0.9607843137254902,0.9607843137254902,0.9607843137254902],"hex":"#f5f5f5"} | semantic.color.dark.surface.hover → --suna-semantic-color-dark-surface-hover | {"colorSpace":"srgb","components":[0.14901960784313725,0.14901960784313725,0.14901960784313725],"hex":"#262626"} | hover surface | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| surface-pressed | semantic.color.light.surface.pressed → --suna-semantic-color-light-surface-pressed | {"colorSpace":"srgb","components":[0.8980392156862745,0.8980392156862745,0.8980392156862745],"hex":"#e5e5e5"} | semantic.color.dark.surface.pressed → --suna-semantic-color-dark-surface-pressed | {"colorSpace":"srgb","components":[0.2,0.2,0.2],"hex":"#333333"} | pressed surface | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| surface-selected | semantic.color.light.surface.selected → --suna-semantic-color-light-surface-selected | {"colorSpace":"srgb","components":[0.9372549019607843,0.9647058823529412,1],"hex":"#eff6ff"} | semantic.color.dark.surface.selected → --suna-semantic-color-dark-surface-selected | {"colorSpace":"srgb","components":[0.09019607843137255,0.1450980392156863,0.32941176470588235],"hex":"#172554"} | selected surface | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| surface-disabled | semantic.color.light.surface.disabled → --suna-semantic-color-light-surface-disabled | {"colorSpace":"srgb","components":[0.9607843137254902,0.9607843137254902,0.9607843137254902],"hex":"#f5f5f5"} | semantic.color.dark.surface.disabled → --suna-semantic-color-dark-surface-disabled | {"colorSpace":"srgb","components":[0.12549019607843137,0.12549019607843137,0.12549019607843137],"hex":"#202020"} | disabled surface | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| border-default | semantic.color.light.border.default → --suna-semantic-color-light-border-default | {"colorSpace":"srgb","components":[0.8980392156862745,0.8980392156862745,0.8980392156862745],"hex":"#e5e5e5"} | semantic.color.dark.border.default → --suna-semantic-color-dark-border-default | {"colorSpace":"srgb","components":[0.2,0.2,0.2],"hex":"#333333"} | default border | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| border-subtle | semantic.color.light.border.subtle → --suna-semantic-color-light-border-subtle | {"colorSpace":"srgb","components":[0.9411764705882353,0.9411764705882353,0.9411764705882353],"hex":"#f0f0f0"} | semantic.color.dark.border.subtle → --suna-semantic-color-dark-border-subtle | {"colorSpace":"srgb","components":[0.14901960784313725,0.14901960784313725,0.14901960784313725],"hex":"#262626"} | subtle separator | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| border-strong | semantic.color.light.border.strong → --suna-semantic-color-light-border-strong | {"colorSpace":"srgb","components":[0.8313725490196079,0.8313725490196079,0.8313725490196079],"hex":"#d4d4d4"} | semantic.color.dark.border.strong → --suna-semantic-color-dark-border-strong | {"colorSpace":"srgb","components":[0.3215686274509804,0.3215686274509804,0.3215686274509804],"hex":"#525252"} | strong boundary | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| border-hover | semantic.color.light.border.hover → --suna-semantic-color-light-border-hover | {"colorSpace":"srgb","components":[0.6392156862745098,0.6392156862745098,0.6392156862745098],"hex":"#a3a3a3"} | semantic.color.dark.border.hover → --suna-semantic-color-dark-border-hover | {"colorSpace":"srgb","components":[0.45098039215686275,0.45098039215686275,0.45098039215686275],"hex":"#737373"} | interactive hover border | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| border-focus | semantic.color.light.border.focus → --suna-semantic-color-light-border-focus | {"colorSpace":"srgb","components":[0.1450980392156863,0.38823529411764707,0.9215686274509803],"hex":"#2563eb"} | semantic.color.dark.border.focus → --suna-semantic-color-dark-border-focus | {"colorSpace":"srgb","components":[0.3764705882352941,0.6470588235294118,0.9803921568627451],"hex":"#60a5fa"} | focus indicator | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| border-disabled | semantic.color.light.border.disabled → --suna-semantic-color-light-border-disabled | {"colorSpace":"srgb","components":[0.8980392156862745,0.8980392156862745,0.8980392156862745],"hex":"#e5e5e5"} | semantic.color.dark.border.disabled → --suna-semantic-color-dark-border-disabled | {"colorSpace":"srgb","components":[0.14901960784313725,0.14901960784313725,0.14901960784313725],"hex":"#262626"} | disabled border | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| brand-primary | semantic.color.brand.primary → --suna-semantic-color-brand-primary | {"colorSpace":"srgb","components":[0.1450980392156863,0.38823529411764707,0.9215686274509803],"hex":"#2563eb"} | semantic.color.brand.primary → --suna-semantic-color-brand-primary | {"colorSpace":"srgb","components":[0.1450980392156863,0.38823529411764707,0.9215686274509803],"hex":"#2563eb"} | brand action fill | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| brand-hover | semantic.color.brand.hover → --suna-semantic-color-brand-hover | {"colorSpace":"srgb","components":[0.11372549019607843,0.3058823529411765,0.8470588235294118],"hex":"#1d4ed8"} | semantic.color.brand.hover → --suna-semantic-color-brand-hover | {"colorSpace":"srgb","components":[0.11372549019607843,0.3058823529411765,0.8470588235294118],"hex":"#1d4ed8"} | brand hover fill | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| brand-pressed | semantic.color.brand.pressed → --suna-semantic-color-brand-pressed | {"colorSpace":"srgb","components":[0.11764705882352941,0.25098039215686274,0.6862745098039216],"hex":"#1e40af"} | semantic.color.brand.pressed → --suna-semantic-color-brand-pressed | {"colorSpace":"srgb","components":[0.11764705882352941,0.25098039215686274,0.6862745098039216],"hex":"#1e40af"} | brand pressed fill | TOKEN_RESOLVED value; OWNER_DECISION assignment |
| brand-foreground | semantic.color.brand.foreground → --suna-semantic-color-brand-foreground | {"colorSpace":"srgb","components":[1,1,1],"hex":"#ffffff"} | semantic.color.brand.foreground → --suna-semantic-color-brand-foreground | {"colorSpace":"srgb","components":[1,1,1],"hex":"#ffffff"} | content on brand fill | TOKEN_RESOLVED value; OWNER_DECISION assignment |

These rows resolve token values only. The choice to map any row to this component, slot or state remains OWNER_DECISION. If a token path is not present, use N/A only where the component has no such visual property; otherwise record a token-gap question rather than inventing a value. All borders, radii, status colors, shadow roles and selected surfaces require a component-specific assignment decision. Contrast must be checked on the actual composed background.

## 5. State and interaction review

**Applicable states:** closed; open; entry; exit; focus-visible; disabled item; selected/checked item; loading/empty/error content states

Evaluate native platform dialog behavior first. Use custom modal mechanics only when a documented platform gap requires them. Modal backdrop and focus context are distinct; use the least elevation that separates the panel.

**Proposed precedence for new controls:** disabled → loading/pending → invalid/error → selected/checked/expanded → pressed → hover → default; focus-visible remains an independent overlay. For non-interactive content, child states remain owned by the child. The existing Button/IconButton loading geometry is not a default for this component.

## 6. Motion and loading

Proposed enter 300ms and exit 200ms token roles; reduced motion removes travel/scale and retains immediate visibility change.

**TOKEN_RESOLVED motion candidates:** semantic motion roles include 75ms press, 100ms micro, 150ms hover, 200ms standard, 250ms expand, 300ms enter, 200ms exit and 1000ms continuous. Mapping a role here remains OWNER_DECISION. Reduced motion removes non-essential travel/scale and decorative animation while preserving immediate state communication. Any spinner, pending UI, delay, timeout, queue, dismissal or interruption rule needs the behavior decision described in the grouped checklist.

## 7. Responsive, RTL and content behavior

Use bounded viewport width/height, internal scroll for long content and safe-area spacing.

Use logical CSS dimensions and properties, preserve reading order and test nested Light/Dark scopes. Review 320 CSS px, 200% text, 400% zoom, RTL, long Turkish and English labels, high-density table data, touch interaction and forced colors. No arbitrary breakpoint is proposed; container/intrinsic behavior is preferred. Any change from the default responsive rule requires owner approval.

## 8. Accessibility and visual verification

Dialog focus, Escape, return focus, nested modality and portal theme scope need explicit acceptance; tooltip is not an interaction container.

Test visible focus, name/description relationships, state announcement, text and non-text contrast, keyboard/pointer/touch parity, reduced motion and forced colors. Include real component composition in the contrast and focus review. Automated axe/browser checks are evidence only; they do not establish real assistive-technology acceptance. Keep a stable text alternative for status or financial data and preserve the full value when visual clipping is used.

## 9. Component decisions required

1. Approve or revise the anatomy, slot order and optional parts.
2. Approve the default size subset, typography mapping, gaps, border/radius/elevation and all state-to-token mappings.
3. Approve state precedence, focus, loading/pending treatment, motion and responsive behavior.
4. Resolve any category-specific decision in O-01 Overlays and floating surfaces; for financial components, do not implement until the explicit domain/API contract is approved.
5. Confirm the exact component specification digest in the owner record. Until that record exists, this draft remains unapproved.

## 10. Visual reference status

This draft has no Figma parity claim. The repository design/token sources were inspected; no live Figma file, node, screenshot or external product asset was used as a component oracle. Button/IconButton are repository references only. The independent visual oracle, browser matrix and accepted tolerance remain future review work.
