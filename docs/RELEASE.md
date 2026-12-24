# Suna release criteria

Suna's package release criteria carry forward from the PayHuz design system. The public source repository and locally packed candidates do not certify release readiness.

- Preserve the approved specification bytes and registry ownership, acceptance, and receipt relationships.
- Run the independent package builds and verify byte-identical canonical archives, their inventory, and the actual Next.js and Vite package consumers.
- Record native browser and accessibility results for the exact candidate. The inherited checklist requires actual Safari and VoiceOver on macOS, native Windows AMD64 and NVDA, iOS Safari with VoiceOver, Android Chrome with TalkBack, and applicable Figma parity evidence.
- Review the resolved dependencies and distributed notices, complete independent security verification, and obtain owner release approval.

Create the canonical candidates with `pnpm build` and `pnpm suna:pack --output artifacts/release-candidate`. For npm publication, publish the approved canonical tarballs in dependency order. The tarballs for tokens and themes must be available before publishing UI. The maintainer needs publish access to the `@huzstudio` npm scope and npm authentication configured on the publishing environment.
