# Suna UI — Component API

**Payhuz Design System · UI 04/09 · v1.0 Draft**

Package: `@payhuz/suna-ui` · Location: `packages/suna-ui`

## 1. API Design Principles

Public APIs must be strictly typed, consistent, predictable, discoverable, composable, accessible by default, minimally abstracted, extensible through documented contracts, and versioned using SemVer. Preserve native React and HTML behavior wherever appropriate.

## 2. Public API Architecture

Consumer → public components, props, events and refs → component implementation → internal primitives, hooks and utilities → Suna Tokens, Themes and Icons. Internal implementation details are not public contracts. Dependencies must remain acyclic.

## 3. TypeScript Standards

Require `strict`, `noImplicitAny`, `strictNullChecks`, declaration files and public type exports. Target `noUncheckedIndexedAccess`; evaluate `exactOptionalPropertyTypes` against the existing monorepo configuration. Prohibit unjustified `any` and `@ts-ignore`. Allow `@ts-expect-error` only for documented exceptions or negative type tests. Use type-only imports where required, generics and discriminated unions where useful. Verify existing compiler settings before changing them.

## 4. Component Props Architecture

Each component owns its public props contract. Preserve native attributes and explicitly omit/redefine conflicting native properties.

```tsx
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
}
```

This is an illustrative contract, not a finalized Button specification.

## 5. Common Props

| Prop | Type | Responsibility |
|---|---|---|
| children | ReactNode | Content |
| className | string | CSS customization |
| style | CSSProperties | Controlled inline styling |
| id | string | DOM identity |
| variant | Component-specific union | Visual hierarchy |
| size | Component-specific union | Dimensions |
| disabled | boolean | Prevent interaction |
| loading | boolean | Pending operation |
| readOnly | boolean | Non-editable value |
| required | boolean | Form requirement |
| fullWidth | boolean | Full width |
| orientation | Component-specific union | Direction |
| ref | Element-specific ref | DOM access |

Expose only relevant props; avoid a universal oversized base interface.

## 6. Prop Naming Conventions

Prefer `disabled`, `loading`, `open`, `checked`, `selected`, `readOnly`, `fullWidth`, `leadingIcon`, `trailingIcon`, `onValueChange`, `defaultValue`, and `className` over `isDisabled`, `isLoading`, `isOpen`, `isChecked`, `isSelected`, `readonly`, `block`, `leftIcon`, `rightIcon`, `valueChanged`, `initialValue`, and `customClass`. Native React naming takes precedence. Use direction-independent terminology for RTL.

## 7. Default Props

Use function parameter defaults. Proposed defaults: variant `primary`, size `md`, disabled/loading/fullWidth `false`, orientation component-specific. Button defaults to `type="button"` to prevent accidental form submission; submit must be explicit. Each component documents its actual defaults.

## 8. Variant and Size Type System

Use finite unions rather than arbitrary strings. Components may support subsets of the shared size vocabulary.

```ts
type ComponentSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type InputSize = Extract<ComponentSize, 'sm' | 'md' | 'lg'>;
```

Verify variant and size mappings against canonical tokens and component specifications.

## 9. Controlled and Uncontrolled API

| State | Controlled | Uncontrolled | Callback |
|---|---|---|---|
| Value | value | defaultValue | onValueChange |
| Checked | checked | defaultChecked | onCheckedChange |
| Open | open | defaultOpen | onOpenChange |
| Expanded | expanded | defaultExpanded | onExpandedChange |
| Selected | selected | defaultSelected | onSelectedChange |

```tsx
<Dialog open={open} onOpenChange={setOpen} />
<Dialog defaultOpen={false} />
```

Controlled state belongs to the consumer. Uncontrolled state initializes from its default. Do not switch ownership during a mounted lifecycle. Prop updates must not be misreported as user actions. Preserve native form reset behavior where applicable.

## 10. Event Contracts

Preserve native React MouseEvent, ChangeEvent, FocusEvent and KeyboardEvent signatures for native handlers. Abstract callbacks such as `onValueChange`, `onCheckedChange`, `onOpenChange`, `onDismiss` and `onSelect` carry documented semantic values or details. Resolve native naming collisions explicitly.

```ts
export type DialogChangeReason = 'trigger' | 'escape-key' | 'outside-press' | 'close-button' | 'programmatic';
export interface DialogChangeDetails { reason: DialogChangeReason; }
export type DialogOpenChangeHandler = (open: boolean, details: DialogChangeDetails) => void;
```

Metadata is optional by component design, not a universal requirement. Programmatic reasons refer to documented component requests, not arbitrary incoming prop changes.

## 11. Event Composition

```ts
function composeEventHandlers<E extends { defaultPrevented: boolean }>(
  external?: (event: E) => void,
  internal?: (event: E) => void,
) {
  return (event: E) => {
    external?.(event);
    if (!event.defaultPrevented) internal?.(event);
  };
}
```

This pattern applies to cancellable interactions. Mandatory cleanup, safe focus management and disabled guards must not be accidentally bypassed. Document event ordering and cancellation per component.

## 12. Ref Architecture

Expose accurate DOM refs: Button → HTMLButtonElement; Input → HTMLInputElement; Textarea → HTMLTextAreaElement; Card → HTMLDivElement; Link → HTMLAnchorElement; Table → HTMLTableElement. DialogContent and Select refs follow their documented anatomy. Choose React 19 ref-as-prop or forwardRef after verifying the supported React peer range. Test callback refs, object refs and composition.

## 13. Polymorphic API

Support `as` for appropriate layout and typography components (Text, Heading, Box, Stack, Grid). Limit Button polymorphism to semantically valid use cases. Do not expose arbitrary polymorphism for Input, Checkbox or Radio.

```ts
type PolymorphicProps<E extends React.ElementType, P> = P & { as?: E } & Omit<React.ComponentPropsWithRef<E>, keyof P | 'as'>;
```

The illustrative type requires compile-time validation of inference, default element types and ref safety. Evaluate `asChild` only where needed.

## 14. Compound Component API

```tsx
<Dialog>
  <Dialog.Trigger>Edit account</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Edit account</Dialog.Title>
      <Dialog.Description>Update your account details.</Dialog.Description>
    </Dialog.Header>
    <Dialog.Body><Input name="accountName" /></Dialog.Body>
    <Dialog.Footer>
      <Dialog.Close>Cancel</Dialog.Close>
      <Button>Save changes</Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog>
```

Also expose independent named parts such as `DialogTrigger`, `DialogContent`, `DialogTitle`, and `DialogDescription`. Verify static compound properties, tree shaking and RSC compatibility. Examples are illustrative; complete accessible form labeling is required in production examples.

## 15. Slot API

Use `children`, `leadingIcon`, `trailingIcon`, `indicator`, `loadingContent`, `emptyContent`, `header`, `footer`, and `renderItem` only when relevant. Slots must preserve semantics. Nested interactive elements inside Button are unsupported. Decorative icons are hidden from assistive technology.

## 16. Generic Component API

```ts
interface SelectOption<TValue extends string> {
  value: TValue;
  label: string;
  disabled?: boolean;
}
interface SelectProps<TValue extends string> {
  options: readonly SelectOption<TValue>[];
  value?: TValue;
  defaultValue?: TValue;
  onValueChange?: (value: TValue) => void;
}
```

```tsx
interface Transaction {
  id: string;
  amount: string;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed';
}
<DataTable<Transaction> data={transactions} columns={columns} getRowId={(row) => row.id} />
```

Preserve consumer data types and inference without unnecessary assertions or `any`.

## 17. Discriminated Union Contracts

```ts
type SelectionProps<T> =
  | { multiple?: false; value?: T; onValueChange?: (value: T) => void }
  | { multiple: true; value?: readonly T[]; onValueChange?: (value: readonly T[]) => void };
```

Reject invalid prop combinations at compile time where practical. Avoid excessive type complexity. Actual selection contracts must define defaults and empty selection semantics.

## 18. Form Component API

Support relevant native properties: `name`, `value`, `defaultValue`, `required`, `disabled`, `readOnly`, `autoComplete`, `placeholder`, `form`, `onChange`, plus documented `invalid` and `onValueChange` where appropriate. Preserve submission, reset, validation and label/description/error relationships. React Hook Form and Formik must not be mandatory dependencies; integrate through native contracts and refs.

## 19. Accessibility API

Support appropriate `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, `aria-expanded`, `aria-controls`, `aria-busy`, `aria-live`, `role` and `tabIndex`. Synchronize component-owned ARIA states with behavior. Prevent accidental overrides of critical semantics. Icon-only controls require an accessible name. Use type checks where practical and runtime/browser tests otherwise.

## 20. Financial Component API

```ts
export interface AmountProps {
  value: string;
  currency: string;
  locale?: string;
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
}
```

Preserve monetary precision. Do not convert decimal strings to JavaScript Number when precision could be lost. Formatting and rounding policies must be explicit and verified in the Amount specification. Currency conversion, payment execution and transaction authority remain outside UI. Unknown status must not be displayed as success. Optimistic financial success is prohibited. Support locale-aware formatting and font fallbacks.

## 21. Public Export Architecture

```tsx
import { Button, Input, Dialog } from '@payhuz/suna-ui';
import { Button } from '@payhuz/suna-ui/button';
import type { ButtonProps, ButtonVariant, ButtonSize } from '@payhuz/suna-ui/button';
```

Prefer named component and type exports. Public hooks require documentation. Internal primitives and utilities remain private. No unsupported deep imports. CSS entry points must be documented. Final export paths belong to Build & Distribution.

## 22. Error Handling

Use TypeScript for invalid variants, sizes and required props. Provide descriptive errors for invalid compound context; development warnings for ownership changes and missing accessible names. Invalid monetary values require an explicit error or documented safe fallback. Unknown financial statuses remain unknown. Never log sensitive values, financial records or API keys in warnings. Do not silently render misleading financial information.

## 23. API Documentation Standard

Document every public prop with type, default, required status, semantics and relevant constraints. Preserve TSDoc in declarations.

```ts
export interface ButtonProps {
  /** Visual hierarchy. @defaultValue 'primary' */
  variant?: ButtonVariant;
  /** Pending operation; prevents repeated activation. @defaultValue false */
  loading?: boolean;
}
```

IDE autocomplete, hover documentation and API references must agree. Include controlled/uncontrolled, accessibility and composition examples as applicable.

## 24. API Versioning and Compatibility

| Change | Version impact |
|---|---|
| New optional prop or component | Usually minor |
| New variant or union member | Compatibility review required |
| Removed or renamed prop/export | Major |
| New required prop | Major |
| Changed ref element type | Major |
| Breaking default behavior or event signature | Major |
| Internal implementation change | Patch or minor |
| Compatible bug fix | Patch |

Union additions may break exhaustive consumers. Deprecations require `@deprecated`, an alternative and migration documentation. No silent breaking changes.

## 25. API Testing Requirements

- [ ] Public prop types and native attributes verified.
- [ ] Invalid prop combinations rejected where specified.
- [ ] Generic inference and ref types verified.
- [ ] Controlled and uncontrolled behavior verified.
- [ ] Event composition and cancellation verified.
- [ ] Native form integration verified.
- [ ] Accessibility props and semantics verified.
- [ ] Compound component contracts verified.
- [ ] SSR, hydration and RSC compatibility verified.
- [ ] Public exports and declaration files verified in isolated consumers.
- [ ] Backward compatibility reviewed.

## 26. API Constraints and Acceptance

Prohibit untyped public APIs, unnecessary `any`, undocumented public props, inconsistent naming, silent breaking changes, private deep imports, unnecessary global context, duplicate state ownership, native semantics degradation, unapproved exports, business logic in UI APIs and financial precision loss.

This document is a v1.0 draft. Native props priority, strict typing, named exports, generics, event metadata, discriminated unions and decimal string monetary values are proposed policies. React peer range, ref strategy, compiler options and exact export paths require repository verification and owner approval. Existing canonical contracts take precedence. No repository changes or implementation authorization are implied. Merge acceptance remains separate from release acceptance. Genuine Safari, actual assistive technology verification and native AMD64 remain mandatory release blockers; Payhuz production remains NO-GO.

**Next specification:** `suna-ui-accessibility.md`.
