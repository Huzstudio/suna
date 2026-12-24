# Suna UI — Figma Integration

**Payhuz Design System | UI 09/09 | v1.0 Draft**

MCP-first, MCP-independent. This specification proposes a design workflow, not authorization to modify Figma, install dependencies, publish packages, or deploy production software.

## 1. Figma Free and MCP Access Policy

Use the Starter plan wherever possible. The planning assumption is up to 20 monthly MCP read calls; write eligibility depends on the account, file permissions, seat, and current service terms. Draft write access must be tested. Do not assume that quota-exempt writes are universally free. Remote MCP is preferred; desktop MCP eligibility must be verified. No paid subscription or AI credit consumption without owner approval.

## 2. Integration Architecture

```mermaid
flowchart TD
  R[Payhuz repository] --> T[Suna Tokens]
  R --> H[Suna Themes]
  R --> I[Suna Icons]
  T --> M[Codex and optional Figma MCP]
  H --> M
  I --> M
  M --> F[Figma design]
  M --> U[Suna UI]
  F --> P[Design parity verification]
  U --> P
  P --> A[apps/suna]
```

The repository remains the canonical technical source. MCP is a development-time convenience, not a runtime dependency.

## 3. Source of Truth

| Area | Authority |
|---|---|
| Token values | Suna Tokens |
| Semantic colors | Suna Tokens / Themes |
| Theme behavior | Suna Themes |
| Icon geometry | Suna Icons |
| Component API and behavior | Approved Suna UI specifications |
| Visual design | Approved Figma components |
| Implementation | Suna UI source |
| Acceptance evidence | Repository audit reports |

Figma edits must not automatically mutate canonical tokens.

## 4. Figma MCP Configuration

Preferred remote endpoint: `https://mcp.figma.com/mcp`. Connect the official Figma integration in Codex where available. Verify account permissions and actual tool availability before use.

| Candidate tool | Purpose |
|---|---|
| `whoami` | Account and plan verification |
| `create_new_file` | Temporary draft |
| `use_figma` | Native components, variables, layouts |
| `upload_assets` | SVG and image transfer |
| `get_design_context` | Design-to-code context |
| `get_screenshot` | Visual verification |
| `get_variable_defs` | Variable verification |

Tool names and eligibility are subject to discovery. Run a small draft write proof of concept before modifying the main design file.

## 5. Figma File Architecture

Use one main Suna Design System file with the following proposed pages or sections:

```text
00 — Cover
01 — Foundations
02 — Icons
03 — Actions
04 — Form Controls
05 — Form Utilities
06 — Data Display
07 — Feedback
08 — Overlays
09 — Navigation
10 — Layout
11 — Typography
12 — Advanced
13 — Financial
14 — Data Visualization
15 — Patterns
16 — Playground
99 — Archive
```

If plan page limits prevent this structure, group categories into sections on fewer pages. Keep light and dark designs in the same file.

## 6. Variable Architecture

- Primitive variables: canonical colors, spacing, sizing, radius and opacity.
- Semantic variables: background, foreground, border, status and interactive aliases.
- Component variables: component-specific bindings where justified.

Preserve primitive → semantic → component relationships. Import a traceable subset of design-relevant tokens rather than requiring every canonical token to fit Figma limits.

## 7. Token Mapping

Illustrative Figma paths: `color/brand/primary`, `color/background/default`, `color/foreground/default`, `color/border/default`, `spacing/4`, `radius/surface`, `button/background/primary`.

Resolve exact paths and values from canonical exports. Record canonical token path, Figma variable ID, alias relationship and mode. Do not create a second canonical token system.

## 8. Light and Dark Theme Strategy

Prefer one component set with light/dark semantic variable modes where supported. Otherwise use separate theme preview frames and explicit token mappings in the same file. Preserve component anatomy across themes. The existing theme engine owns runtime behavior. Illustrative brand blue and surface radius references are #2563EB and 16px; exact component bindings require canonical verification.

## 9. Typography Integration

Use Google Sans Flex for headings, body, buttons, form controls and financial amounts; Google Sans Code for code, API keys and transaction identifiers. Preserve Suna Themes font contracts, weights and fallback behavior. Verify font availability to Figma and remote MCP independently of local installation. Report unavailable fonts and substitutions; never silently substitute.

## 10. Icon Integration

Reuse the existing 515 Suna Icons families and outline, filled and sharp variants. Import canonical SVG geometry, preserve names and variant relationships, and verify existing Figma icons before importing missing assets. Do not redraw icons or create duplicates.

## 11. Component Naming

Figma component names must correspond to public React component names, such as `Button`, `IconButton`, `Input`, `InputGroup`, `Dialog`, `DropdownMenu` and `PaymentStatus`.

## 12. Component Properties

Illustrative Button properties:

| Property | Kind | Example |
|---|---|---|
| Variant | Variant | Primary |
| Size | Variant | Medium |
| State | Variant | Default |
| Label | Text | Continue |
| Leading Icon | Boolean | True |
| Trailing Icon | Boolean | False |
| Icon | Instance swap | ArrowForward |
| Loading | Boolean | False |

Avoid combinatorial variant explosion. Define how Loading and State interact so they cannot contradict each other. Use text, boolean and instance-swap properties where appropriate.

## 13. Variant Naming

| Figma | React |
|---|---|
| Primary | `primary` |
| Secondary | `secondary` |
| Outline | `outline` |
| Ghost | `ghost` |
| Destructive | `destructive` |
| Link | `link` |

Only expose variants applicable to each approved component specification.

## 14. Size Mapping

Extra Small → `xs`; Small → `sm`; Medium → `md`; Large → `lg`; Extra Large → `xl`. Resolve actual dimensions from canonical sizing tokens. Not every component supports every size.

## 15. Interactive State Mapping

Button baseline: Default, Hover, Pressed, Focus Visible, Disabled and Loading. Verify additional applicable states per component specification. Default appearance need not show a focus ring, but visible keyboard focus is mandatory. Use canonical state colors and focus tokens, not illustrative preview values.

## 16. Auto Layout Standards

| Figma | CSS equivalent |
|---|---|
| Horizontal Auto Layout | Flex row |
| Vertical Auto Layout | Flex column |
| Gap | `gap` |
| Padding | Logical padding |
| Fill container | Flexible sizing |
| Hug contents | Intrinsic sizing |
| Fixed size | Explicit dimensions |
| Wrap | `flex-wrap` |

Bind padding, gap and sizing to tokens. Use absolute positioning only when justified. Verify alignment, text growth, wrapping and responsive behavior.

## 17. Component Anatomy

Layer names must correspond to documented anatomy and slots. For example, Dialog includes Root, Header, Body, Footer and Close where applicable. Preserve meaningful layer names and editable native structure.

## 18. Design-to-Code Mapping

| Figma property | React API |
|---|---|
| Variant | `variant` |
| Size | `size` |
| Label | `children` |
| Leading Icon | `leadingIcon` |
| Trailing Icon | `trailingIcon` |
| Disabled | `disabled` |
| Loading | `loading` |
| Full Width | `fullWidth` |

Hover and focus preview properties do not imply public React props. Native interaction semantics take precedence.

## 19. Component Registry

```yaml
component: Button
category: actions
priority: P0
figma:
  fileKey: pending
  componentSetId: pending
  approvedVersion: pending
code:
  package: '@payhuz/suna-ui'
  export: Button
  entryPoint: '@payhuz/suna-ui/button'
specification:
  path: components/actions/button.md
status:
  design: pending
  tokenMapping: pending
  implementation: pending
  parity: pending
```

The registry provides traceability without mandatory paid Code Connect. Paths are proposed and must be reconciled with the actual repository.

## 20. MCP Usage Optimization

Track actual read usage against the verified account quota. Reuse metadata associated with a specific commit and Figma version. Batch related operations where supported. Avoid repeated reads, unnecessary writes and stale cached evidence. A manual counter is not authoritative account quota information.

## 21. Component Development Workflow

1. Approve component specification: API, anatomy, variants, states and accessibility.
2. Resolve canonical token mappings.
3. Generate native editable Figma components using MCP when available.
4. Obtain owner visual approval.
5. Implement React and native CSS using Codex.
6. Run unit, browser, visual and accessibility tests.
7. Compare Figma and browser outputs.
8. Complete independent audit, documentation and registry updates.

## 22. Design Parity Verification

Verify colors, font family, weight, size, line height, spacing, dimensions, radius, borders, shadows, canonical icon geometry, interactive states, light/dark appearance and responsive behavior. Record platform-dependent font rasterization differences. Unexplained visual differences fail acceptance. Figma screenshots do not replace functional or accessibility testing.

## 23. Synchronization Policy

| Change | Direction |
|---|---|
| Canonical tokens | Repository → Figma |
| Theme definitions | Repository → Figma |
| Icons | Repository → Figma |
| Approved visual design | Figma → Implementation |
| Component API | Specification → Figma properties |
| Design metadata | Figma → Registry |
| Bug fixes | Approved change → Both |

No uncontrolled bidirectional synchronization.

## 24. Figma Change Safety

- Test initial MCP writes in a temporary draft.
- Preserve existing component and variable IDs where possible.
- Require separate approval for bulk deletion or recreation.
- Make synchronization idempotent and prevent duplicates.
- Apply changes in small, reviewable batches.
- Establish a recoverable backup before major changes.

## 25. MCP Fallback Strategy

If MCP is unavailable, use manual Figma editing and JSON, SVG or PNG references. Maintain identical Suna UI quality contracts. Evaluate a local Figma development plugin only if access or pricing becomes a material obstacle. No mandatory paid service dependency.

## 26. Repository Integration

Proposed structure:

```text
packages/suna-ui/
├── registry/
│   ├── components.json
│   ├── figma-mapping.json
│   └── acceptance-status.json
├── design/
│   ├── token-mapping.json
│   ├── component-metadata/
│   └── references/
├── audit/
│   ├── figma-integration.md
│   ├── design-parity.md
│   └── token-synchronization.md
└── scripts/
```

Figma tooling must not introduce Suna UI runtime dependencies.

## 27. Integration Acceptance

- [ ] Figma account and plan verified
- [ ] Remote MCP connection verified
- [ ] Draft write access verified
- [ ] Existing design preserved
- [ ] Variable limits verified
- [ ] Canonical token mapping verified
- [ ] Font availability verified
- [ ] Icon geometry verified
- [ ] Component naming verified
- [ ] Auto Layout verified
- [ ] Variant properties verified
- [ ] Light and dark verified
- [ ] Accessibility states verified
- [ ] Registry mapping verified
- [ ] Design parity verified
- [ ] Fallback workflow documented

All items are pending; this checklist is not evidence of completed verification.

## 28. Integration Constraints

No mandatory paid Figma subscription, runtime MCP dependency or Code Connect dependency. No unauthorized design deletion, duplicate variables or components, canonical token mutation from Figma, silent font substitution, unapproved paid AI credit consumption, unauthorized hardcoded design values or unverified parity claims.

## Status and Next Steps

All nine Suna UI architecture specification drafts are prepared. This is documentation progress, not implementation progress. Independently audit all nine specifications for contradictions and repository compatibility, then perform a small Figma MCP proof of concept before package foundation and component implementation. The proposed v1 inventory remains 90 public components (49 P0 and 41 P1), with 10 P2 components deferred.

Account-specific write eligibility, plan limits, font access, variable capacity and actual repository paths remain unverified. No Figma or repository changes have been performed. Genuine Safari, real assistive technology and native AMD64 verification remain mandatory release blockers. Payhuz production release remains NO-GO. No npm publication, deployment or GitHub Actions activation is authorized.
