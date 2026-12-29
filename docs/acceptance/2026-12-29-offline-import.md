# Offline payment import limits — 2026-12-29

## Finding and correction

The P3/C1 review of merged wallet PR #14/#15 found a remaining import path:
`reviewOffline` and `sign` accepted an unsigned payment above the 100,000-byte
relay limit even though normal planning and signed import rejected it. The same
gap was reproduced in the extension with a 120,141-byte public, unfunded fixture.

Implementation commit: `9a6f9f6df5e95c706c65950b1105afdef9d2070a`, based on
wallet main `9a518ba6c8370580b811b34fac3df1e3b9a0c48c`.

The shared browser/native core now checks encoded transaction length and actual
input count before unlocking or using a key. Both the input list and HD paths
use the existing `wallet::MAX_INPUTS` limit. No transaction format, signature
scheme, network rule, fee policy or backup format changed.

## Focused validation

```sh
cargo test --locked --offline -p requant-browser-core --test offline_size_limits
```

macOS arm64, Rust 1.90.0: **3 passed, 0 failed** (10.11 seconds excluding build).
The project toolchain, lockfile and dependencies were not modified.

- An output list above the byte limit fails for both review and signing. A wrong
  password deliberately verifies that the size failure precedes unlocking.
- 601 actual inputs fail even when the imported HD-path list is empty.
- A payment below the limit still reviews, signs and reimports successfully.
  Plain and time-locked kind-2 encodings retain their exact size when signed.

The parent reviewed the exact implementation and regression diff, compared the
fixture with the extension fix, and inspected the passing log. No blocking
findings remained in this scoped patch review; no redundant full suite was run.
Required eligible-account approval and CI remain separate integration gates.

The original review found no other blocking functional issues in the scoped
amount/dust/fee, network-identity or testnet recovery changes. This is not a full
wallet or consensus audit. Native installed-app acceptance and the pending public
testnet transfer remain open. No user wallet, live payment, server, release key,
mainnet setting or RTX 5070 was used.

The previous all-platform candidate `60798d11` does not contain this correction
and must not be presented as the final fixed release. Rebuild the integrated
reviewed source when the pending PRs are merged, then resume signed-release
qualification.
