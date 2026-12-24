# Batch 01A acceptance

**SUNA UI BATCH 01A — GO**

Button v1 and IconButton v1 satisfy the component development acceptance gates. Implemented and accepted mandatory components: 2 / 90.

See the [implementation evidence](IMPLEMENTATION.md), [measured results](measurements.json), [visual matrix](visual-matrix.json), [requirement matrix](requirement-matrix.csv) and [owner decisions](OWNER_DECISIONS.md). The historical [pre-implementation report](REPORT.md) remains part of the record. Initial local and remote main was `2c56149598bd96de1caafa238f6555a2742c8416`.

## Commands and results

| Command                                                            | Result                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm suna:check`, architecture and integrity stages               | PASS. The original protected hashes and two new specifications verified. Interface, registry, distribution, native peers and package contracts passed.                                                                                                                                                                     |
| `pnpm --filter @payhuz/suna-ui test:unit` and coverage stage       | PASS. 29 package tests, 29/29 lines, 5/5 functions and 26/26 branches. Statement coverage counts are in measurements.json.                                                                                                                                                                                                 |
| `node packages/suna-ui/test/reference.browser.mjs <original-json>` | PASS. 480 Chromium results. The final run verifies the SVG spinner sizes and the XL IconButton's 2.5 px stroke.                                                                                                                                                                                                            |
| `pnpm suna:performance` and `pnpm suna:stress`                     | PASS. Both C2 budgets pass. The bounded Chromium workload had no errors, requests or named controller or detached native targets in its four heap summaries. These are lab measurements.                                                                                                                                   |
| `pnpm suna:compatibility`                                          | PASS. Nine packaged router/browser combinations. React-driven loading covers touch, Enter, Space, submit/reset, click, preserved focus and accessible names from both supported mechanisms. Vite emits build-time module-directive warnings for client entries. Browser console and request checks pass.                   |
| `pnpm suna:reproducibility --release`                              | PASS. Two isolated frozen installs/builds, identical dist inventories and 20 matching canonical packages per package. The UI hash matches the actual consumed archive. Raw pnpm archive variation was still observed.                                                                                                      |
| `pnpm suna:security` audit stage                                   | PASS. Gitleaks retained 121 reviewed findings. The first scan stopped on the changed UI inventory digest. Fresh triage reproduced the digest from the expected paths and updated only that exact baseline. Trivy scanned the locked graph including development dependencies with a fresh DB and reported zero advisories. |

| Package | Canonical gzip SHA-256                                             |
| ------- | ------------------------------------------------------------------ |
| Tokens  | `c4282ffba6ad7da599e8d2a47327c6bdfc49952a660265041c66b76bcf83046f` |
| Themes  | `1b50aec8cc220fdbbd58a29d0bca7cff7b4c1986147f74865a2519c11872f35e` |
| UI      | `9b7af88e8b547e67917092da8627a9e96688d8f4d4e99e071bb0c003275b023c` |
| Icons   | `9121b74a93a7967e5a59fdad163addd3ccc8f4355c4947ec55ddfae342d33dea` |

## Combined audit and pre-merge repository gate

`pnpm suna:audit --release` exited 0. All nine stages passed. Each of three Themes runs had 65 passes and the existing WebKit forced-color-adjust capability skip. The action browser fixture passed 1,080 geometry cases and the three 320 CSS px RTL reflow and enlarged-text checks. The audit linked its packed consumers to the two-root reproducibility results.

The isolated `TURBO_CONCURRENCY=1 pnpm quality:check` at the implementation and review candidate `35f2f757304769aaea9ee25e7b471cc31b186992` exited 0 using official ARM64 Node 24.24.0, pnpm 10.32.1, Python 3.13.18, .NET 10.0.405, Docker Engine 29.10.2 and Compose 5.8.1. Lint ran 10/10 tasks, typecheck 14/14, unit 10/10 and build 10/10. The gate ran 284 distinct repository cases, including 104 package cases, 135 .NET cases, 11 Dashboard E2E cases and 34 repository Python cases.

Earlier complete-gate attempts exposed the shell pnpm/SDK mismatch, a Python formatting failure and native SWC unavailability with the bundled Node. The official Node and exact toolchain restored those checks. A later concurrent verification failed one Dashboard mobile keyboard case after an invalid Next Server Actions request. The isolated rerun passed the entire suite with no application or test changes. Post-merge verification runs the complete gate again on the publication tree.

Pre-merge Docker inventories retained all 210 original container identities, 130 volumes, 105 image identities and 35 custom networks. No task-created containers or volumes remained after the gate.

## Release and preservation

The Suna package release and Payhuz production remain NO-GO. Live Figma parity, genuine Safari and the native assistive technology matrix, human security acceptance, licensing, release custody, hosted CI, staging and recovery remain release requirements where applicable. Playwright WebKit is browser-engine evidence. The Docker-managed default bridge changed identity during verification. The pre-existing detached worktree registration remains at `6586c49d70c65ef409028d369d05da29ae301123`; the checkout path was already absent.
