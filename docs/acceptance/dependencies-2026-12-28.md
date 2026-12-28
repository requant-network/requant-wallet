# Wallet release dependency maintenance — 2026-12-28

## Scope

Prepared against wallet main `9a518ba6`, independently of the native UI fix in PR #17. This change updates dependency manifests/lockfiles only; it does not change wallet formats, signing rules, consensus activation, payment policy, public deployment or update trust keys. No RTX 5070 access or live transaction was performed.

## Updates

| Dependency | Before | After | Reason |
|---|---|---|---|
| Vite | 7.3.7 | 7.3.8 | [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7); patched development server |
| semver | 6.3.1 | 6.3.2 | [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6); npm audit found this additional Babel dependency |
| cookie | 0.18.2 | 0.18.3 | [GHSA-8wcq-xq25-7fhm](https://github.com/advisories/GHSA-8wcq-xq25-7fhm); upstream fixed release |
| serde_with / serde_with_macros | 3.14.1 | 3.21.0 | [GHSA-7gcf-g7xr-8hxj](https://github.com/advisories/GHSA-7gcf-g7xr-8hxj); patched serialization adapter |
| serde_json | 1.0.140 | 1.0.145 | Minimum required by the fixed serde_with; the exact pins in browser-core and the portable wallet were updated together |

Cargo also resolved the required darling macro updates and bs58 dependency. Vite development scripts remain bound to loopback. npm audit on the final lockfile reports zero known vulnerabilities; this is not a security audit or a claim that the entire application has no vulnerabilities.

## Remaining Linux dependency

[GHSA-wrw7-89jp-8q8g](https://github.com/advisories/GHSA-wrw7-89jp-8q8g) for GLib remains open. The Linux dependency tree is Tauri 2.12.2 / GTK 0.18.2 / WebKit2GTK 2.0.2 → glib 0.18.5. The registry has no newer 0.18 release; the advisory lists the fix in 0.20.0. Forcing that incompatible series does not update the existing GTK dependency family safely.

A compatible upstream update or a reviewed backport, followed by Linux build and runtime acceptance, remains required before qualifying the Linux release. The advisory has not been suppressed or dismissed. `cargo tree` for the native macOS target contains no GLib dependency; that observation is not a general exploitability assessment of the Linux build.

## Release boundaries

PR #17's browser E2E CI passed before this maintenance run. Both changes need review/merge and qualification together in the final signed candidate. The existing updater signing key is still unavailable. No replacement key was generated and no feeds or installers were published.

The previous testnet faucet transaction `ec9be57291ae8ae97dd2b8e4415b9512310425ea0cad409d064b230104dab405` still had zero confirmations when checked once in this run. C2's confirmed native outgoing transfer remains open; no new faucet request or outgoing payment was made.

## Validation

- `npm run check`: production build and 36 existing JS tests passed. After the additional semver patch, the final production build and all 36 JS tests passed again.
- `npm audit --json` on the final lockfile: 0 known vulnerabilities, including development dependencies.
- One combined native Rust test run: 83 passed, 0 failed, 0 ignored. Included wallet-core, browser-core, portable wallet and native app library/integration tests; network vectors, backup restoration, transaction review, precision, storage and signed-bundle checks passed.
- Local Rust toolchain: isolated Rust 1.90.0, two build jobs; system tooling unchanged. Locked dependency resolution succeeded.
- Final Windows/Linux/Android and combined native-error-fix and dependency-update signed-release installation acceptance remain separate release checks. No platform was marked production-ready by these tests.

No advisory suppression, dependency fork or new local patch of GTK/GLib was introduced. Private test keys, wallet backups and build credentials are excluded from Git.
