# Suna release criteria

Suna's independent release requires verification of the exact source and package candidates.

- Preserve the approved specification bytes and registry ownership, acceptance, and receipt relationships.
- Verify the existing coverage floors and critical branches with `pnpm suna:coverage artifacts/release-coverage` after the build.
- Run the independent package builds and verify byte-identical canonical archives, their inventory, and the actual Next.js and Vite package consumers.
- Record native browser and accessibility results for the exact candidate. The inherited checklist requires actual Safari and VoiceOver on macOS, native Windows AMD64 and NVDA, iOS Safari with VoiceOver, Android Chrome with TalkBack, and applicable Figma parity evidence.
- Review the resolved dependencies and distributed notices, complete independent security verification, and obtain owner release approval.

## Record changes

Add a short entry to `unreleased` in [the changelog](./changelog.json) for each user-facing change in the same pull request. Include behavior changes, fixes, deprecations, and changes to setup instructions. The [documentation site](https://suna.huzstudio.com/changelog/) reads this file from the Suna commit that passed CI.

## Approve and publish a release

1. Set all six public Suna package manifests to the same new stable SemVer version. Move the changes that ship into a new first entry under `releases` in the changelog. Use the package version and a date in `YYYY-MM-DD` format.
2. Merge the candidate to main and wait for Suna CI to pass. CI retains the canonical tarballs as the `suna-npm-packages` artifact. Download that artifact for review and run `pnpm suna:compatibility --archives <artifact-directory> --evidence artifacts/browser-evidence` against the exact candidate.
3. After the checks above and owner approval, push a `v<version>` tag at that main commit. The tag starts `Publish Suna release`. It publishes those CI archives in dependency order, updates npm's `latest` tags, and creates the GitHub Release from the changelog.

Set up npm Trusted Publishing once for each of the six public packages. Use GitHub organization `Huzstudio`, repository `suna`, and workflow filename `release.yml`. In the trusted publisher's allowed actions, enable both `npm publish` and `npm dist-tag`. [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).

Before the first CLI release, verify publishing access for `@huzstudio/suna` separately. Its registry record and latest tag may be absent. The release script checks existing integrity on retries.

If a release is interrupted, rerun the release workflow for the same tag. It reuses an existing package version only when its registry integrity matches the CI archive. Keep the CI artifact available until publishing succeeds.

## Form and table checks

After building the packages, install the pinned Playwright browsers with `pnpm --dir packages/suna-themes exec playwright install chromium firefox webkit`. Run `pnpm test:forms` for native form submission, validation, keyboard entry, column pinning, reflow and axe checks in both themes. Run `pnpm test:visual` on macOS for the Chromium screenshot comparisons at 320 and 900 CSS pixels. The reference images live in `packages/suna-ui/test/visual/darwin`. Review the Playwright diff before accepting a change. Regenerate only intentional changes with `pnpm test:visual --update-snapshots=changed` and inspect the updated images.

The screenshot suite covers the form and table fixtures. The packed Next.js and Vite comparison and the broader component audit remain separate. On macOS, use an isolated Firefox home for the audit.

```sh
mkdir -p artifacts/browser-evidence
CFFIXED_USER_HOME="$(mktemp -d)" node packages/suna-ui/test/components.browser.mjs chromium firefox webkit artifacts/browser-evidence/components.json
```

## Chart checks

Run `pnpm --dir packages/suna-charts test:browser` after the workspace build. Inspect the generated gallery in `artifacts/preview-0.3.0/index.html` and the light and dark screenshots for 320 and 1280 CSS pixels. Verify that grouped and stacked bars show the same original values, that the keyboard can reach each point, and that data tables work at both widths. The packed consumer matrix also exercises Charts in Next.js and Vite. Before promoting the documentation site, build its Charts page against the matching Suna revision.

## Blocks checks

Build the workspace and run `pnpm --dir packages/suna-blocks test:browser` with Chromium, Firefox and WebKit installed. The gallery is a private workspace. Blocks ships as source in the CLI catalog.

Build the documentation export from the matching Suna checkout, then run its tests. Check that every block has a live preview, matching source files and setup instructions. Verify that expanding a preview and pressing Escape preserves form values. In the invoice print preview, check that only the invoice appears. Promote the Suna sources before deploying the corresponding documentation.

## CLI checks

Build all workspaces before packing. The CLI catalog embeds the version of Suna UI used at build time. Confirm that all six public versions match the release tag and the operating system can execute the packaged `suna` binary. The CLI tarball is named `huzstudio-suna-<version>.tgz`.

Run `node packages/suna-cli/test/packed.mjs artifacts/ci-pack/huzstudio-suna-[0-9]*.tgz` to exercise both JavaScript and TypeScript output against the exact archive. Check the install guide, UI imports and Blocks setup commands in the matching documentation revision before publishing.
