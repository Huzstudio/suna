# Suna Icons

`@huzstudio/suna-icons` is a React 19 ESM package. It exports 515 named components with TypeScript declarations. Each component renders an inline SVG and works in a Server Component or a Client Component. React is the runtime peer dependency.

## Install and use

The first npm release is pending release verification. Once published, install the package with `pnpm add @huzstudio/suna-icons`. To use it from this workspace before publication, add the package to the consumer and build its exports.

```sh
pnpm --filter <consumer> add '@huzstudio/suna-icons@workspace:*'
pnpm --filter @huzstudio/suna-icons build
```

```tsx
import { ArrowRightIcon, HeartIcon } from "@huzstudio/suna-icons";
import type { IconName, IconProps, IconVariant } from "@huzstudio/suna-icons";

<ArrowRightIcon />;
<HeartIcon variant="filled" size={24} color="rebeccapurple" aria-label="Favorite" />;
```

| API                                       | Behavior                                                                                                                                        |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `IconName`                                | Union of all canonical kebab-case names such as `arrow-right`.                                                                                  |
| `IconVariant` and `variant`               | `"outline"` (default), `"filled"`, or `"sharp"`.                                                                                                |
| `size`                                    | Number or CSS length string. Defaults to 20. Explicit `width` and `height` take precedence on their respective axes.                            |
| `color`                                   | Defaults to `currentColor`. The surrounding text color is inherited.                                                                            |
| `className`, `style`, SVG props and `ref` | Forwarded to the root SVG. The component owns its geometry, `viewBox`, and decorative visibility. Use event handlers inside a Client Component. |

An unnamed icon defaults to `aria-hidden="true"` and `focusable="false"`. Use `aria-label` or `aria-labelledby` for a meaningful standalone icon. Named icons default to `role="img"`. Inside an already labelled button or link, leave the icon unnamed. Give an icon-only control its accessible name on the button or link.

Named imports support tree shaking. Use a named import for each icon a module needs. Avoid runtime enumeration of the export namespace when bundle size matters.

## Catalog and sources

- `sources/ionicons/` contains 1,357 byte-for-byte official SVGs from [Ionicons v8.1.1](https://github.com/ionic-team/ionicons/releases/tag/v8.1.1). There are 421 outline, 421 sharp, 421 filled and 94 single-drawing logos.
- `sources/custom/` holds reviewed Suna geometry. The existing `ArrowRightIcon` default keeps its original 20 × 20 viewBox and path.
- `providers/mapping.json` owns the public catalog. `providers/ionicons.json` pins the release, immutable commit and archive digest. `providers/ionicons.SHA256SUMS` covers each original SVG and the upstream MIT text in `licenses/`.
- `scripts/` validates SVGs and generates static TSX, declarations through TypeScript, and an export per canonical name. `.optimized/` contains normalized SVGs and the verified mapping for inspection. `src/generated/` contains the TSX and type source. Both directories are reproducible local build output.
- `dist/` contains ESM and declarations. The package payload includes `dist/`, the Suna license, the upstream MIT notice and this README.

Ionicons separately notes that its brand icons are trademarks of their respective owners and do not imply endorsement. The included MIT notice covers the upstream copyright license; follow each brand owner's terms when using a logo. [Pinned upstream notice](https://github.com/ionic-team/ionicons/blob/89cba595a74a36596b7e3a461474bb517a9685a1/README.md).

The generator accepts static shapes, groups and allowlisted presentation values. It strips metadata, converts supported inline styling to presentation attributes, and maps monochrome black to `currentColor`. It preserves geometry coordinates and the source viewBox. Active content, resource references, unsupported styles and unknown attributes fail generation.

## Add an icon or replace a provider

1. Choose a unique semantic kebab-case name with no provider or variant suffix. Its named export is PascalCase plus `Icon`. Keep published names and exports stable.
2. Place reviewed SVGs in `sources/custom/` or a dedicated provider directory. For a new vendor, record the source revision, integrity inventory and license notice, and add its source verification to the generation workflow.
3. Edit `providers/mapping.json` to point each of the three explicit variant keys at a source relative to `sources/`. Duplicate names, component-name collisions and missing sources fail generation. If variants deliberately share artwork, add a nonempty `sharedGeometry` reason. The 94 logo entries explicitly share their sole source drawing. Generation never substitutes a missing file.
4. For a provider replacement, update the paths under the existing canonical keys and review visual equivalence and license terms. The public imports, components and props derive from the keys and variant contract.
5. Generate, verify and run the package tests. Review the mapping diff and the affected optimized geometry before committing.

## Refresh Ionicons

Review the official release and license, update the version, immutable commit, archive URL, SHA-256 and expected SVG count in `providers/ionicons.json`, then run these commands from the repository root. Import accepts `--archive /path/to/source.tar.gz` for an offline copy of the same pinned archive. Review source and checksum diffs, including deleted SVGs, and update explicit mappings before generation.

```sh
pnpm --filter @huzstudio/suna-icons icons:import
pnpm --filter @huzstudio/suna-icons icons:generate
pnpm --filter @huzstudio/suna-icons icons:verify
pnpm --filter @huzstudio/suna-icons test:unit
```

Only import needs the upstream archive. Build and tests use the local collection. Python's standard library handles XML and archive parsing. React DOM tests static rendering, and the pinned esbuild development dependency checks that a browser bundle includes only the requested icon module.
