# Suna UI — Component Architecture

**Payhuz Design System · UI 02/09 · v1.0 Draft**

Status: proposed architecture, pending owner approval. Examples are illustrative, not verified canonical exports or final component contracts. This document complements `suna-ui-foundation.md`.

## 1. Architecture layers

| Layer | Responsibility |
|---|---|
| Application | Dashboard, checkout, merchant portal; business logic |
| Composite components | DataTable, DatePicker, Combobox |
| Base components | Button, Input, Badge, Card |
| Internal primitives | Slot, Focus, Portal, Presence |
| Design foundation | Suna Tokens, Themes, Icons |

Dependencies flow downward. Circular dependencies are prohibited.

## 2. Component classification

| Class | Examples |
|---|---|
| Presentational | Badge, Separator, Skeleton |
| Interactive | Button, Switch, Checkbox |
| Input | Input, Textarea, Select |
| Compound | Tabs, Accordion, RadioGroup |
| Overlay | Dialog, Popover, Tooltip |
| Composite | DataTable, Combobox, DatePicker |
| Layout | Stack, Grid, Container |
| Financial presentation | Amount, PaymentStatus |

State ownership, client boundaries, testing and performance budgets depend on classification.

## 3. Component anatomy

| Part | Responsibility |
|---|---|
| Root | Main element |
| Trigger | Initiates interaction |
| Content | Main content |
| Label | Visible label |
| Description | Supporting text |
| LeadingIcon / TrailingIcon | Start/end icon |
| Indicator | State indicator |
| Header / Body / Footer | Structural regions |
| Overlay | Background layer |
| Close | Dismissal control |

Use only relevant anatomy parts. Button anatomy consists of root, label and optional leading/trailing icons.

## 4. Variants

| Variant | Purpose |
|---|---|
| `primary` | Main action |
| `secondary` | Secondary action |
| `outline` | Lower visual emphasis |
| `ghost` | Minimal interaction surface |
| `destructive` | Destructive action |
| `link` | Text-based action |

```tsx
<Button variant="primary">Continue</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="outline">Details</Button>
<Button variant="ghost">Settings</Button>
<Button variant="destructive">Delete</Button>
<Button variant="link">Learn more</Button>
```

Use TypeScript unions. Defaults and supported variants are component-specific. Variants must not change functional semantics or represent authoritative financial states.

## 5. Sizes

Proposed control scale, subject to canonical sizing verification:

| Size | Height | Use |
|---|---:|---|
| xs | 24 px | Compact controls |
| sm | 32 px | Tables and toolbars |
| md | 40 px | Default |
| lg | 48 px | Large forms |
| xl | 56 px | Prominent actions |

Visual size and interaction target may differ. Meet applicable WCAG target-size requirements; prefer 44 px touch targets. Use canonical sizing tokens rather than hardcoded values.

## 6. States

| State | Meaning |
|---|---|
| default | Resting appearance |
| hover | Pointer interaction |
| pressed | Transient activation |
| focus-visible | Keyboard focus indication |
| disabled | Interaction blocked |
| loading | Operation pending |
| selected | Selected item |
| checked | Checked control |
| indeterminate | Partial selection |
| expanded | Expanded content |
| invalid | Invalid value |
| read-only | Non-editable value |
| open / closed | Overlay visibility |

States may coexist, such as invalid and focus-visible. Define precedence per component. Prefer native CSS for hover, focus and active states; avoid unnecessary React state. Preserve visible keyboard focus.

## 7. State management

Native state handles browser behavior. Uncontrolled state belongs to the component; controlled state belongs to the consumer.

```tsx
<Switch checked={enabled} onCheckedChange={setEnabled} />
<Switch defaultChecked={false} />
```

Do not mutate controlled props or switch between controlled and uncontrolled ownership during a component lifetime. Verify form reset, disabled, read-only and programmatic updates where applicable.

## 8. Composition

Prefer composable parts over oversized prop APIs.

```tsx
<Card>
  <Card.Header>
    <Card.Title>Total balance</Card.Title>
    <Card.Description>Available funds</Card.Description>
  </Card.Header>
  <Card.Body>
    <Amount value="12480.00" currency="USD" />
  </Card.Body>
  <Card.Footer>
    <Button>View transactions</Button>
  </Card.Footer>
</Card>
```

Provide independent named exports for tree shaking and RSC compatibility. Verify static compound properties separately in RSC environments.

```tsx
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from '@payhuz/suna-ui';
```

## 9. Slots and content

```tsx
<Button leadingIcon={<AddOutline />} trailingIcon={<ChevronForwardOutline />}>
  Create payment
</Button>
```

Illustrative slot props: `children`, `leadingIcon`, `trailingIcon`, `indicator`, `header`, `footer`, `emptyContent`, `loadingContent`; all accept ReactNode where appropriate. Verify actual Suna Icons exports before implementation. Support consumer-provided icons. Hide decorative icons from assistive technology and require accessible names for icon-only controls.

## 10. Polymorphism

```tsx
<Text as="p">Description</Text>
<Text as="span">Inline text</Text>
<Heading as="h2">Transactions</Heading>
```

Text, Heading, Box and Stack may support polymorphism. Button support is limited by semantic correctness. Input, Checkbox and Switch retain their required semantics. Evaluate `asChild` only when needed; preserve ref typing, native events and HTML semantics.

## 11. Internal primitives

| Primitive | Responsibility |
|---|---|
| Slot | Element composition |
| Portal | Overlay placement |
| Presence | Mount/unmount lifecycle |
| FocusScope | Focus management |
| DismissableLayer | Outside interaction and dismissal |
| VisuallyHidden | Screen-reader content |
| RovingFocus | Group keyboard navigation |
| ScrollLock | Modal scroll management |
| Positioner | Floating positioning |
| Collection | Item coordination |
| LiveRegion | Accessible announcements |

Implement only as needed. Evaluate trusted headless dependencies for complex behavior, subject to approval. Primitives are private by default.

## 12. Shared hooks

| Hook | Responsibility |
|---|---|
| useControllableState | State ownership |
| useComposedRefs | Ref composition |
| useStableId | SSR-safe IDs |
| usePrevious | Previous value |
| useEventCallback | Current callback |
| useIsomorphicLayoutEffect | SSR-safe layout effects |
| useReducedMotion | Motion preference |
| useMediaQuery | Responsive behavior |
| useDirection | LTR/RTL resolution |
| useFormControl | Form relationships |

Proposed inventory only. Avoid unnecessary wrappers around native React APIs.

## 13. DOM and data attributes

```html
<button class="suna-button" data-suna-component="button"
  data-variant="primary" data-size="md" data-loading="true"
  aria-busy="true" disabled>Continue</button>
```

| Attribute | Purpose |
|---|---|
| data-suna-component | Component identity |
| data-slot | Anatomy part |
| data-variant | Visual variant |
| data-size | Size |
| data-state | Mutually exclusive state |
| data-disabled | Disabled styling |
| data-loading | Loading styling |
| data-invalid | Validation styling |
| data-orientation | Orientation |
| data-side | Overlay side |
| data-align | Overlay alignment |

Data attributes never replace native HTML or ARIA semantics. Define serialization and presence rules per component.

## 14. Styling contract

```css
@layer suna.components {
  .suna-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .suna-button[data-variant="primary"] { /* canonical tokens */ }
  .suna-button:focus-visible { /* canonical focus tokens */ }
  .suna-button:disabled { /* canonical disabled tokens */ }
}
```

Token flow: primitive → semantic → component → CSS → rendered component. Use approved semantic tokens if component tokens are absent. Record gaps; never introduce a second canonical token source. Preserve existing cascade layers and theme contracts.

## 15. Event architecture

| Event | Meaning |
|---|---|
| onClick | Native click |
| onChange | Native input change |
| onValueChange | Abstract value change |
| onCheckedChange | Checked change |
| onOpenChange | Overlay visibility |
| onExpandedChange | Expansion |
| onSelect | Item selection |
| onDismiss | Dismissal request |
| onFocus / onBlur | Native focus events |

Preserve consumer handlers. Document handler ordering and preventDefault behavior per component. Prevent unintended activation during disabled/loading states. Backend remains responsible for financial idempotency and duplicate-request safety.

## 16. Overlay architecture

Support portals, canonical z-index tokens, modal focus trapping, focus restoration, appropriate Escape dismissal, configurable outside interaction, modal scroll locking, nested overlays, floating collision detection, scoped theme preservation and reduced motion. Portal rendering must not lose scoped theme values. Verify modal and non-modal behavior separately.

## 17. Providers

| Provider | Purpose |
|---|---|
| ThemeProvider | Provided by Suna Themes |
| DirectionProvider | LTR/RTL when needed |
| LocaleProvider | Locale configuration when needed |
| ToastProvider | Toast lifecycle |
| Component context | Compound coordination |
| SunaProvider | Optional facade if justified |

No duplicate theme engine or mandatory global provider for simple components.

## 18. Naming conventions

| Item | Convention | Example |
|---|---|---|
| Component | PascalCase | IconButton |
| Props type | PascalCase + Props | ButtonProps |
| Hook | camelCase with use | useControllableState |
| Folder/file | kebab-case | icon-button.tsx |
| CSS class | suna-kebab-case | suna-icon-button |
| Slot attribute | kebab-case | leading-icon |
| Event | camelCase with on | onValueChange |
| Boolean prop | meaningful camelCase | disabled, loading |
| Variant | kebab-case | destructive |

## 19. Module structure

```text
src/
├── components/
│   ├── button/
│   │   ├── button.tsx
│   │   ├── button.types.ts
│   │   ├── button.css
│   │   ├── button.test.tsx
│   │   └── index.ts
│   ├── input/
│   └── dialog/
├── primitives/
│   ├── slot/
│   ├── portal/
│   ├── presence/
│   └── focus-scope/
├── hooks/
├── utilities/
├── providers/
├── types/
├── styles/
└── index.ts
```

Do not import another component's private files. Move shared behavior into appropriate primitives, hooks or utilities. Avoid unnecessary files for simple components.

## 20. Component specification contract

Every component specification covers identity, anatomy, variants, sizes, states, public API (props/events/types/refs), composition, behavior, accessibility (ARIA/keyboard/focus), theming (light/dark/scoped), responsive and touch behavior, internationalization and RTL, SSR/hydration, performance budgets, Figma mapping, testing and acceptance criteria.

## 21. Component lifecycle

1. Specification: define technical contract.
2. Figma design: variants, sizes and states.
3. Token mapping: verify canonical references.
4. Implementation: React, TypeScript and CSS.
5. Verification: behavior, visuals, accessibility and performance.
6. Documentation: API and examples.
7. Independent audit: verify conformance.
8. Acceptance: separate merge and release decisions.

## 22. Architecture constraints

Prohibited: circular dependencies, duplicate theme engines, duplicate canonical tokens, duplicate font assets, business logic in UI, UI-owned network requests, runtime CSS generation, global mutable state, unapproved runtime dependencies, private deep imports, unnecessary client boundaries, silent accessibility degradation and theme-change remounts.

## 23. Decision status and release constraints

The six variants, five size levels, compound API, limited polymorphism, internal primitives and data attribute contract are proposals pending approval and verification against actual canonical exports. No repository modifications are authorized by this draft. Existing mandatory release blockers remain open: genuine Safari, actual assistive technology verification and native AMD64. Playwright WebKit does not replace genuine Safari. Payhuz production readiness remains NO-GO.

Next specification: `suna-ui-styling.md`.
