# Suna release criteria

Suna's independent release requires verification of the exact source and package candidates.

- Preserve the approved specification bytes and registry ownership, acceptance, and receipt relationships.
- Verify the existing coverage floors and critical branches with `pnpm suna:coverage artifacts/release-coverage` after the build.
- Run the independent package builds and verify byte-identical canonical archives, their inventory, and the actual Next.js and Vite package consumers.
- Record native browser and accessibility results for the exact candidate. The inherited checklist requires actual Safari and VoiceOver on macOS, native Windows AMD64 and NVDA, iOS Safari with VoiceOver, Android Chrome with TalkBack, and applicable Figma parity evidence.
- Review the resolved dependencies and distributed notices, complete independent security verification, and obtain owner release approval.

Create the canonical candidates with `pnpm build` and `pnpm suna:pack --output artifacts/release-candidate`. Test those archives with `pnpm suna:compatibility --archives artifacts/release-candidate --evidence artifacts/browser-evidence`. For npm publication, publish the approved canonical tarballs in dependency order. The tarballs for tokens and themes must be available before publishing UI. The maintainer needs publish access to the `@huzstudio` npm scope and npm authentication configured on the publishing environment.
