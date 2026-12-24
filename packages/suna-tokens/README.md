# @huzstudio/suna-tokens

Framework-independent Suna design tokens for TypeScript, CSS, DTCG JSON and design-tool handoff. The package has no React, browser, DOM, Tailwind or Figma runtime dependency.

## Architecture

The DTCG Format Module 2025.10 source files under `tokens/` are the single source of truth. Primitive tokens are theme-independent; semantic tokens carry approved Light/Dark mappings; component tokens record specified component values without implementing component behavior. Deprecated pre-existing public values live in a separate legacy source.

The canonical JSON stores typed token records. Its versioned `$extensions.payhuz` namespace and the `payhuz-resolved-tokens-v1` JSON format identifier are retained for compatibility with existing token consumers. The source extension preserves the design-specification crosswalk, responsive matrices, and guidance. Validation compares the records with that embedded crosswalk. See the [specification decisions](specifications/SPECIFICATION_DECISIONS.md) for normalization decisions.

### Format support

The generator supports sRGB color, px/rem dimensions, ms/s durations, numbers, font families and weights, cubic Béziers, and the shadow, typography, border and transition shapes used in the package. It resolves curly-brace token references, including references nested in composite values, and supports inherited group types. The package does not implement general DTCG ingestion, JSON Pointer references, group inheritance via `$extends`, `$root` group tokens, standalone gradient or stroke-style tokens, other standard color spaces, or the separate Resolver Module for contexts and modes.

Standard tokens are encoded in the DTCG tree. Unsupported CSS values, prose and compatibility projections live in `$extensions.payhuz.compatibilityRecords`. This includes the CSS `border: none` composite in both modes and the deprecated legacy shadow string. Those records are projected into the existing TypeScript, CSS and resolved JSON interfaces. The DTCG interchange export carries the records in namespaced extensions for consumers that understand them. Their old locations in the interchange tree are retired. A schema pass covers the encoded types and values. The source and baseline checks cover Suna-specific semantics. [DTCG Format Module](https://www.designtokens.org/tr/2025.10/format/) · [DTCG Color Module](https://www.designtokens.org/tr/2025.10/color/)

## Naming

Token paths retain their design-system category and semantic role. CSS names use `--suna-` followed by lowercase path segments separated by hyphens. Decimal path segments normalize their decimal point to a hyphen (`spacing/0.25` becomes a unique `--suna-primitive-spacing-spacing-0-25`). Validation rejects any CSS name collision.

## Usage

```ts
import { tokenVariable, type TokenName } from "@huzstudio/suna-tokens";
import { colorTokens } from "@huzstudio/suna-tokens/color";

const name: TokenName = "semantic.color.light.foreground.primary";
const cssValue = tokenVariable(name); // var(--suna-semantic-color-light-foreground-primary)
void [colorTokens, cssValue];
```

Import the generated styles explicitly:

```ts
import "@huzstudio/suna-tokens/tokens.css";
import "@huzstudio/suna-tokens/tokens.responsive.css";
import "@huzstudio/suna-tokens/tokens.reduced-motion.css";
```

`tokens.css` contains primitive and Light/Dark semantic variables. It supports `:root`, `[data-suna-theme="light"]` and `[data-suna-theme="dark"]`. `tokens.light.css` and `tokens.dark.css` contain semantic mode overrides and are intended to load alongside the base `tokens.css`. The package does not set a theme or touch the DOM.

Responsive CSS is compiled with literal breakpoint values from canonical JSON because custom properties cannot serve as media-query conditions. Reduced-motion output provides opt-in semantic motion values for decorative durations, delays and easing, plus scale/translate/rotate defaults. It excludes the continuous motion token so functional loading/progress feedback remains available; it does not apply a global animation reset or remove financial status feedback.

JSON exports include the DTCG document with standard composite tokens, a statically resolved representation, a Figma-oriented collection/mode mapping, a specification coverage manifest and a contrast report. Brand primitive values are shared between modes. Light and Dark semantic chart entries alias the shared primitive palette. The four approved Light mappings use stronger contrast while keeping the corresponding Dark mappings. Four Light payment foregrounds also use approved darker palette entries. Payment and general status roles are independent. Figma token-type mappings are documented, but full Figma compatibility is not claimed without an actual import/export test.

## Granular imports

Named imports from category subpaths allow bundlers to retain individual values. Existing category objects remain convenient for enumerating values. Access through a category object can retain the whole object in a bundle.

```ts
import {
  primitiveColorBlue500,
  semanticColorLightPaymentSucceeded,
} from "@huzstudio/suna-tokens/color";
import { primitiveSpacingSpacing4Rem } from "@huzstudio/suna-tokens/spacing";
import { semanticTypographyBodyMd } from "@huzstudio/suna-tokens/typography";

void [
  primitiveColorBlue500,
  semanticColorLightPaymentSucceeded,
  primitiveSpacingSpacing4Rem,
  semanticTypographyBodyMd,
];
```

## Source verification and approved changes

The original Markdown sources are immutable. Repository quality commands verify the exact source paths and their SHA-256 manifest before formatting. Package validation reads the original token specifications, matches source rows to the canonical representation and verifies the approved source overrides and unchanged-value baseline. `coverage.json` reports source row identifiers, source cells, mapped targets, standard tokens and projected extension records. The previous 1,595 figure combined original rows with Color output leaves. See [specification decisions](specifications/SPECIFICATION_DECISIONS.md).

An owner-approved change to an original semantic value requires a source-addressed override with the old value, approved replacement, theme, target and reason. Changing immutable source bytes or the value baseline requires a separate reviewed update. Run the commands below after updating the canonical JSON and review the generated output. Add primitives before semantic aliases, then component aliases. Targets must exist, preserve types and remain acyclic.

## Theme integration

`@huzstudio/suna-themes` can consume the generated semantic token contract and continue to own theme selection and provider behavior. This package exports values and CSS. Interactive controls that need a visible boundary may use `border.interactive`. Decorative borders, disabled states and focus retain their own roles. Rendered controls, adjacent chart marks, chart encoding and color-vision differences require separate component verification.

## Figma integration

The Figma export preserves token names, values, aliases, collections and Light/Dark modes where specified. Composite typography, shadow, border and motion values map to the corresponding Figma variable or style concepts where supported. Tool-specific import behavior remains unverified; review a real Figma round trip before claiming compatibility.

## Commands

```sh
pnpm --filter @huzstudio/suna-tokens tokens:validate
pnpm --filter @huzstudio/suna-tokens tokens:generate
pnpm --filter @huzstudio/suna-tokens tokens:verify
pnpm --filter @huzstudio/suna-tokens build
pnpm --filter @huzstudio/suna-tokens test:unit
pnpm --filter @huzstudio/suna-tokens typecheck
pnpm --filter @huzstudio/suna-tokens lint
```

## Compatibility policy

The existing flat `tokens`, `Token`, `tokenVariable`, and `tokens.css` contract remains available. Historical values are marked deprecated in the separate legacy source and are excluded from normative specification counts. Removing them requires a dedicated migration and consumer change. New canonical token names and their semantics are additive; changing or removing a public token requires an explicit migration plan.
