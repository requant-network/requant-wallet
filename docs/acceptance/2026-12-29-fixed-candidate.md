# Fixed wallet and extension candidate — 2026-12-29

The fixed integrated wallet source `926f561508cb01b94d1d1397e7fe232c1afc19c0`
passed [all-platform CI run 52595162412](https://github.com/requant-network/requant-wallet/actions/runs/52595162412)
and [browser CI run 52595170500](https://github.com/requant-network/requant-wallet/actions/runs/52595170500).
The matching extension source `380d497b96e6d91d7592f547e81bed71543629f8`
passed [CI run 52595181064](https://github.com/requant-network/requant-wallet-extension/actions/runs/52595181064).
Wallet and extension browser E2E results were **6 passed** and **8 passed**.

The unchanged wallet PR #19 collector verified **five CI archives and 25 files**
from the successful source-matched wallet run. The extension archive digest,
packaged source/version and ZIP hash were verified separately. The macOS package
is version 0.5.5 with both x86_64 and arm64 architectures; its ad-hoc signature
passed a read-only deep/strict `codesign` check. Android package identity and
version 0.5.5/versionCode 5005 match; its existing CI signature passed APK v2
verification with one signer. No application was launched or installed.

The first macOS job was cancelled before executing steps because GitHub could
not acquire a hosted runner and reported macOS arm64 capacity constraints. A
single retry of only that job succeeded as attempt 2 of the same run/source.
All prior green jobs were retained. No workflow/source/runner-label changes or
extra all-platform dispatch occurred.

The candidate source branches remain `codex/fixed-testnet-candidate-20261229`.
They contain unchanged wallet PR #17/#18/#19/#20 and extension PR #14/#15 heads
through explicit merge commits, including the offline import fixes absent from
the older wallet candidate `60798d11`. Documentation is on a separate evidence
branch so the CI source heads stay exact.

See the [complete verification report](evidence/fixed-candidate-2026-12-29/README.md),
[combined inventory](evidence/fixed-candidate-2026-12-29/fixed-candidate-manifest.json),
[wallet file inventory](evidence/fixed-candidate-2026-12-29/wallet-build-manifest.json)
and [scope/remaining gates](evidence/fixed-candidate-2026-12-29/SCOPE.md).
Original binary packages and downloaded CI archives remain outside Git.

This is a testnet build candidate, not a published release. The original PRs
remain open, review-required and blocked under branch protection. The updater
private key is unavailable in this session. No new key, trust change, updater
signature, signed web envelope, extension feed, public release, installed-wallet
change, live payment, mainnet action or RTX 5070 workload occurred. Native
installed-app/update/rollback acceptance and independent security review remain
separate gates.
