# Suna CLI

Set up Suna in an existing React application and add editable blocks or local UI exports. Use Node.js 22.13+ and React and React DOM ^19.3.1.

## Get started

Run these commands from your application directory.

```sh
npm install -D @huzstudio/suna
npx --no-install suna list
npx --no-install suna init --theme system --color purple --dry-run
npx --no-install suna init --theme system --color purple
npx --no-install suna add button login dashboard
```

For a source checkout, you can also run `node packages/suna-cli/src/cli.mjs add login --cwd /path/to/app --dry-run` after the build.

## Commands

- `list [ui|blocks]` shows the bundled catalog without reading a project.
- `init` installs missing base dependencies and adds global style imports. Use `--theme light|dark|system` to set the HTML root and `--color blue|purple|teal` to add primary button colors. Omit the flags to preserve project defaults.
- `add <item> [...items]` also performs setup. Use `ui:sidebar` or `block:sidebar` for the shared name.
- `--cwd <directory>` selects the project. `--dry-run` previews changes without installing or writing files. `--no-install` writes files and prints the dependency command for manual installation.

The CLI detects npm, pnpm, Yarn or Bun from the packageManager field or lockfile. It defaults to npm. Existing direct dependencies keep their versions. Check compatibility before mixing Suna versions.

## File layout

The CLI looks for React main or index files, a Next.js App Router root layout or an existing Pages Router _app in the project root or src. Entry extensions determine TypeScript or JavaScript output. Theme selection requires a static HTML root in a Vite/React HTML file or a Next.js layout. For Pages Router, set the theme in the custom document.

For a project with src/main.tsx, add these imports to a page in src:

```tsx
import { Button } from "./suna/ui/button";
import Login from "./suna/blocks/login";
import Dashboard from "./suna/blocks/dashboard";
```

UI files re-export the corresponding package entry. Blocks are copied with a shared stylesheet and use local sample data. The CLI does not render them automatically. File conflicts stop the operation before dependency installation. A failed package manager can still change its own files. Repeating the same command skips unchanged output.

## Local verification

Run `pnpm --dir packages/suna-cli test:built` after building. The packed archive test runs from the repository root with `node packages/suna-cli/test/packed.mjs <archive.tgz>`. It installs the local archive offline and verifies all entries in both source formats.
