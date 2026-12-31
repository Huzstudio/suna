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

1. Set all four public Suna package manifests to the same new stable SemVer version. Move the changes that ship into a new first entry under `releases` in the changelog. Use the package version and a date in `YYYY-MM-DD` format.
2. Merge the candidate to main and wait for Suna CI to pass. CI retains the canonical tarballs as the `suna-npm-packages` artifact. Download that artifact for review and run `pnpm suna:compatibility --archives <artifact-directory> --evidence artifacts/browser-evidence` against the exact candidate.
3. After the checks above and owner approval, push a `v<version>` tag at that main commit. The tag starts `Publish Suna release`. It publishes those CI archives in dependency order, updates npm's `latest` tags, and creates the GitHub Release from the changelog.

Set up npm Trusted Publishing once for each of the four public packages. Use GitHub organization `Huzstudio`, repository `suna`, and workflow filename `release.yml`. In the trusted publisher's allowed actions, enable both `npm publish` and `npm dist-tag`. [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).

If a release is interrupted, rerun the release workflow for the same tag. It reuses an existing package version only when its registry integrity matches the CI archive. Keep the CI artifact available until publishing succeeds.

## Form and table checks

After building the packages, install the pinned Playwright browsers with `pnpm --dir packages/suna-themes exec playwright install chromium firefox webkit`. Run `pnpm test:forms` for native form submission, validation, keyboard entry, column pinning, reflow and axe checks in both themes. Run `pnpm test:visual` on macOS for the Chromium screenshot comparisons at 320 and 900 CSS pixels. The reference images live in `packages/suna-ui/test/visual/darwin`. Review the Playwright diff before accepting a change. Regenerate only intentional changes with `pnpm test:visual --update-snapshots=changed` and inspect the updated images.

The screenshot suite covers the form and table fixtures. The packed Next.js and Vite comparison and the broader component audit remain separate. On macOS, use an isolated Firefox home for the audit.

```sh
mkdir -p artifacts/browser-evidence
CFFIXED_USER_HOME="$(mktemp -d)" node packages/suna-ui/test/components.browser.mjs chromium firefox webkit artifacts/browser-evidence/components.json
```
