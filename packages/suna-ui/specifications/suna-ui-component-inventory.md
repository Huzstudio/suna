# Suna UI — Component Inventory

**Payhuz Design System · UI 06/09 · v1.0 Draft**

## 1. Overview

Suna UI is a general-purpose React component library with a dedicated financial UI category. The proposed inventory contains 100 public components across 12 categories, 12 internal primitive candidates and eight development phases. Compound component parts are not counted separately.

## 2. Priority system

- P0: foundational and critical application requirements.
- P1: extended general-purpose functionality.
- P2: future expansion, excluded from mandatory v1 delivery.

P0 implementation precedes P1 where dependencies permit. All entries below are proposed, not implemented or accepted.

## 3–14. Public component inventory

### 3. Actions

| Component | Priority |
|---|---|
| Button | P0 |
| IconButton | P0 |
| Link | P0 |
| ButtonGroup | P1 |
| Toggle | P1 |

Native actions and links; Toggle represents pressed state.

### 4. Form Controls

| Component | Priority |
|---|---|
| Input | P0 |
| Textarea | P0 |
| Select | P0 |
| Checkbox | P0 |
| Radio | P0 |
| RadioGroup | P0 |
| Switch | P0 |
| Slider | P1 |
| NumberInput | P1 |
| PasswordInput | P1 |
| SearchInput | P1 |
| OTPInput | P1 |
| FileInput | P1 |
| ColorPicker | P2 |

Reuse Input for password and search controls. FileInput selects files without uploading them.

### 5. Form Utilities

| Component | Priority |
|---|---|
| Label | P0 |
| Field | P0 |
| FormMessage | P0 |
| FormDescription | P0 |
| InputGroup | P0 |
| Fieldset | P1 |

Native form relationships; no mandatory validation library.

### 6. Data Display

| Component | Priority |
|---|---|
| Card | P0 |
| Badge | P0 |
| Avatar | P0 |
| Table | P0 |
| Statistic | P0 |
| AvatarGroup | P1 |
| DescriptionList | P1 |
| List | P1 |
| Tag | P1 |
| Timeline | P1 |
| CodeBlock | P1 |
| CopyButton | P1 |

Table is semantic; sorting, filtering and selection belong to DataTable.

### 7. Feedback

| Component | Priority |
|---|---|
| Alert | P0 |
| Toast | P0 |
| Progress | P0 |
| Spinner | P0 |
| Skeleton | P0 |
| EmptyState | P0 |
| ErrorState | P1 |
| Banner | P1 |
| Result | P1 |

Toast supports minimal bottom-positioned notifications; exact behavior belongs to its own specification.

### 8. Overlays

| Component | Priority |
|---|---|
| Dialog | P0 |
| AlertDialog | P0 |
| Drawer | P0 |
| Popover | P0 |
| Tooltip | P0 |
| DropdownMenu | P0 |
| ContextMenu | P1 |
| HoverCard | P1 |
| Sheet | P2 |

Share overlay infrastructure; Sheet requires a distinct behavioral justification or should be consolidated with Drawer.

### 9. Navigation

| Component | Priority |
|---|---|
| Tabs | P0 |
| Breadcrumb | P0 |
| Pagination | P0 |
| Sidebar | P0 |
| NavigationMenu | P1 |
| Stepper | P1 |
| SegmentedControl | P1 |
| Menubar | P2 |
| BottomNavigation | P2 |
| AnchorNavigation | P2 |

Router-independent navigation.

### 10. Layout

| Component | Priority |
|---|---|
| Box | P0 |
| Container | P0 |
| Stack | P0 |
| Inline | P0 |
| Grid | P0 |
| Separator | P0 |
| ScrollArea | P1 |
| AspectRatio | P1 |
| Spacer | P1 |
| Resizable | P2 |

Prefer stateless, RSC-compatible layout components.

### 11. Typography

| Component | Priority |
|---|---|
| Text | P0 |
| Heading | P0 |
| Caption | P0 |
| Code | P1 |
| Strong | P1 |
| Emphasis | P1 |

Use Google Sans Flex and Google Sans Code through Suna Themes.

### 12. Advanced

| Component | Priority |
|---|---|
| Accordion | P0 |
| Combobox | P1 |
| Command | P1 |
| Calendar | P1 |
| DatePicker | P1 |
| DateRangePicker | P1 |
| DataTable | P1 |
| TreeView | P2 |

Evaluate headless dependencies separately; none are approved here.

### 13. Financial

| Component | Priority |
|---|---|
| Amount | P0 |
| PaymentStatus | P0 |
| TransactionStatus | P0 |
| CurrencyInput | P1 |
| CurrencySelect | P1 |
| PaymentMethod | P1 |
| TransactionId | P1 |
| BalanceDisplay | P1 |

Preserve monetary precision and backend authority. PaymentMethod displays masked data only. Verify actual domain status contracts.

### 14. Data Visualization

| Component | Priority |
|---|---|
| Sparkline | P2 |
| Chart | P2 |
| ChartLegend | P2 |

Defer chart dependencies and isolate their bundle cost.

## 15. Internal primitives

Private candidates: Slot, Portal, Presence, FocusScope, DismissableLayer, RovingFocus, VisuallyHidden, ScrollLock, Positioner, Collection, LiveRegion, Primitive. Implement only when needed; evaluate existing solutions.

## 16. Dependency architecture

Dependencies must be acyclic. The following are candidate relationships, not verified implementation contracts.

| Component | Dependencies |
|---|---|
| IconButton | Button, Icons |
| PasswordInput | Input, IconButton |
| SearchInput | Input, InputGroup |
| Select | Collection, Positioner, Focus |
| Dialog | Portal, Presence, FocusScope |
| AlertDialog | Dialog, Button |
| DropdownMenu | Positioner, Collection, RovingFocus |
| Combobox | Input, Popover, Collection |
| DatePicker / DateRangePicker | Calendar, Popover |
| DataTable | Table, Checkbox, Pagination |
| CurrencyInput | Input, CurrencySelect |
| PaymentStatus | Badge, Icons |
| BalanceDisplay | Amount, Statistic |
| TransactionId | Code, CopyButton |

## 17. Development roadmap

1. Package Foundation: exports, CSS, fixtures, primitives and shared hooks.
2. Core Components: actions, typography and layout.
3. Forms: controls, field relationships and validation semantics.
4. Data Display & Feedback: tables, cards, metrics and notifications.
5. Overlays & Navigation: focus, positioning and navigation.
6. Advanced Components: combobox, command, calendar, date pickers and data table.
7. Financial Components: precise display, input and domain status contracts.
8. Integration & Acceptance: P0/P1 coverage, Figma parity, independent audit, package acceptance and apps/suna integration.

P0 financial components may be implemented earlier. P2 is not mandatory in these phases. Assign every P0/P1 entry to a phase before implementation.

## 18. Release scope

| Category | P0 | P1 | P2 | Total |
|---|---:|---:|---:|---:|
| Actions | 3 | 2 | 0 | 5 |
| Form Controls | 7 | 6 | 1 | 14 |
| Form Utilities | 5 | 1 | 0 | 6 |
| Data Display | 5 | 7 | 0 | 12 |
| Feedback | 6 | 3 | 0 | 9 |
| Overlays | 6 | 2 | 1 | 9 |
| Navigation | 4 | 3 | 3 | 10 |
| Layout | 6 | 3 | 1 | 10 |
| Typography | 3 | 3 | 0 | 6 |
| Advanced | 1 | 6 | 1 | 8 |
| Financial | 3 | 5 | 0 | 8 |
| Data Visualization | 0 | 0 | 3 | 3 |
| **Total** | **49** | **41** | **10** | **100** |

Proposed v1 scope: **90 components**. Future scope: 10. Counts are derived from the actual inventory, superseding inconsistent summary counts in the preceding discussion.

## 19. Complexity classification

| Level | Examples | Requirements |
|---|---|---|
| C1 Simple | Badge, Text, Separator | Semantics and CSS |
| C2 Standard | Button, Input, Switch | State, events, refs |
| C3 Compound | Tabs, Accordion, Field | Context and composition |
| C4 Complex | Dialog, Select, Popover | Focus, keyboard, positioning |
| C5 Advanced | DataTable, DatePicker, Combobox | Composite behavior and generics |

Complexity determines test depth, performance budgets and audit depth.

## 20. Component status registry

Proposed files under `packages/suna-ui/registry/`: `components.json`, `dependencies.json`, `priorities.json`, `acceptance-status.json`. Maintain a machine-readable source of truth and validate consistency across files.

```yaml
component: Button
category: actions
priority: P0
complexity: C2
targetRelease: v1
status:
  specification: pending
  figma: pending
  tokenMapping: pending
  implementation: pending
  unitTests: pending
  browserTests: pending
  accessibility: pending
  visualRegression: pending
  documentation: pending
  independentAudit: pending
  acceptance: pending
```

Do not mark a component accepted until applicable gates pass.

## 21. Component specification structure

Use `specifications/components/<category>/<component>.md`, with kebab-case names. Each public component requires a specification following the existing Component Architecture template: identity, anatomy, variants, sizes, states, API, composition, behavior, accessibility, theming, responsive behavior, internationalization, SSR, performance, Figma, testing and acceptance.

## 22. Figma organization

Use one design file with light/dark variable modes, not duplicated theme files. Proposed pages:

- 00 — Cover
- 01 — Foundations
- 02 — Icons
- 03 — Actions
- 04 — Form Controls
- 05 — Form Utilities
- 06 — Data Display
- 07 — Feedback
- 08 — Overlays
- 09 — Navigation
- 10 — Layout
- 11 — Typography
- 12 — Advanced
- 13 — Financial
- 14 — Data Visualization
- 15 — Patterns
- 16 — Playground
- 99 — Archive

Button example: Variant=Primary, Size=Medium, State=Default, Leading Icon=True, Trailing Icon=False, Full Width=False. Prefer boolean properties, instance swaps and text properties over unnecessary variant combinations.

## 23. Out of scope

Payment processing, authentication engines, API clients, financial calculations, database access, application routing, global business state, external analytics and third-party service integrations belong to application or backend layers. Rich text editors, drag-and-drop builders and full spreadsheet engines are outside v1. Dashboard templates belong to apps/suna or application patterns.

## 24. Inventory acceptance

- [ ] Categories and component names approved
- [ ] Priorities and v1 scope approved
- [ ] Internal primitive candidates reviewed
- [ ] Dependency graph verified and acyclic
- [ ] Figma organization approved
- [ ] Financial domain contracts verified
- [ ] Development phases approved
- [ ] Registry schema defined
- [ ] Out-of-scope boundaries documented

## Decision status

Draft only. Inventory, priorities, dependency graph, phase ordering and Figma organization require owner approval and repository verification. No new dependencies or repository changes are authorized by this document. Genuine Safari, actual assistive technology sessions and native AMD64 verification remain mandatory release blockers. Merge acceptance is separate from release acceptance. Payhuz production remains NO-GO.

Specification progress: 6/9. Next: `suna-ui-testing-quality.md`.
