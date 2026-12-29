# Linux GLib compatibility fix — 2026-12-29

## Change

The Linux Tauri/GTK stack still resolves to GLib 0.18.5. Both the registry and
the official 0.18 branch were checked: neither contains a compatible fixed
release. The wallet now selects a local copy of that published crate with the
official `VariantStrIter::impl_get` fix applied. The change passes a mutable
output pointer to `g_variant_get_child`.

- Advisory: https://rustsec.org/advisories/RUSTSEC-2024-0429.html
- Official patch: https://github.com/gtk-rs/gtk-rs-core/commit/b5a4071e439bef2b5eea76c3aa25e5ae84839e34
- Upstream review: https://github.com/gtk-rs/gtk-rs-core/pull/1343
- Published archive SHA256: `233daaf6e83ae6a12a52055f568f9d7cf4671dabb78ff9560ab6da230ce00ee5`
- Patched `src/variant_iter.rs` SHA256: `a0f5ee8acb8faa089bcdfbc9a57372609fce7654026ccef7d9a224d05a654ccc`

All 121 upstream files were compared against the verified archive. The only
changed upstream file is `src/variant_iter.rs`, with exactly the two upstream
line changes. An additional `REQUANT_BACKPORT.md` records provenance and removal
conditions. The MIT license and all upstream package settings are retained.

The package remains version 0.18.5. No advisory ignore or artificial version
bump was introduced. A version-only scanner may continue to report the advisory;
the patch provenance and release qualification must be reviewed separately.

## Validation

- The workspace lockfile changed only to select the local GLib source and add
  the private regression-test package. Other dependency versions stayed fixed.
- `cargo tree --locked --target x86_64-unknown-linux-gnu -p requant-wallet-app
  -i glib` resolves the native wallet's GTK/WebKit dependencies to this patched
  source, rather than a separate unused copy.
- A separate Debian Bookworm ARM64 container with system GLib 2.74.6 and the
  repository-pinned Rust 1.99.0 ran
  `cargo test --locked --release -p requant-linux-compat`: **3 passed, 0 failed**.
  Coverage: forward/reverse iteration, Unicode and empty strings, mixed
  iteration/skipping with retained borrowed values, length, exhaustion and
  oversized indexes. The run used two CPU cores and a 3 GiB memory limit.
- The upstream crate emits existing lifetime/style warnings on the current
  compiler. These were not suppressed or modified as part of this backport.
- A Linux x86_64 CI job now runs the same optimized regression checks and
  `cargo check --locked -p requant-wallet-app` after building the frontend.
  Its result will be recorded after the updated PR completes CI.
- `git diff --check` passed for the project changes.

## Release status

This continues dependency PR #18. PR #17 (native error messages) and PR #18
passed their previous browser CI runs and still require independent review.
The new Linux CI and refreshed browser CI must finish on the updated PR.

This check does not qualify a signed Linux installer or its UI, and does not
close the broader independent review requirement R2. The final combined
candidate, updater signing key, installation/update acceptance and native
confirmed testnet transfer remain open. No signature activation, public-node
deployment, mainnet, real payment or RTX 5070 access occurred.
