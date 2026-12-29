# Fixed testnet candidate — 2026-12-29

The exact fixed candidate sources passed all three dispatched CI workflows.
The five wallet artifact groups and the extension package were collected from
their successful source-matched runs, and every downloaded CI archive matched
GitHub's recorded SHA-256 digest. No public release was created.

## Sources and CI

| Product/check | Exact source | Successful CI run |
| --- | --- | --- |
| Wallet all-platform build | `926f561508cb01b94d1d1397e7fe232c1afc19c0` | [52595162412](https://github.com/requant-network/requant-wallet/actions/runs/52595162412) |
| Wallet browser E2E | `926f561508cb01b94d1d1397e7fe232c1afc19c0` | [52595170500](https://github.com/requant-network/requant-wallet/actions/runs/52595170500) |
| Extension build and E2E | `380d497b96e6d91d7592f547e81bed71543629f8` | [52595181064](https://github.com/requant-network/requant-wallet-extension/actions/runs/52595181064) |

Both source branches are `codex/fixed-testnet-candidate-20261229`. The wallet
contains unchanged PR #17/#18/#19/#20 heads, and the extension contains unchanged
PR #14/#15 heads. Explicit merge commits preserve the original topic history.
There were no merge conflicts or additional application changes. Both products
remain version `0.5.5` on testnet. The old wallet candidate `60798d11` lacks the
offline-import fix and is superseded as a fixed-source build candidate.

Wallet CI completed checks, web, Windows x64, macOS universal, Linux x64 and
Android arm64 jobs. The exact-source browser runs passed **6 wallet E2E tests**
and **8 extension E2E tests**, alongside their configured Rust/Node checks. Each
workflow was dispatched once; no local builds or duplicate focused tests ran.
The first macOS job was cancelled before executing any steps because GitHub
could not acquire a hosted runner and reported macOS arm64 capacity constraints.
Only that job was retried once on the same run/source, retaining every green
job. The original state and annotation are preserved with the retry record.

## Artifact evidence

`wallet-build-manifest.json` was produced by the unchanged collector from wallet
PR #19. It binds the successful workflow run, source commit, five archive IDs,
GitHub/downloaded archive hashes and every extracted file hash.
`extension-build-manifest.json` records the successful extension run and archive
hash, and confirms the packaged ZIP's source, network, version, SHA-256 and MV3
manifest version. `fixed-candidate-manifest.json` combines both inventories.
The manifests are local provenance evidence, not signed GitHub attestations or
release/update manifests. Original ZIP archives and binary packages remain
outside Git.

| Candidate package | SHA-256 |
| --- | --- |
| `app-universal-release.apk` | `b3d420774d81067f13a696ff1a3c2628d4e8c3efa62789b38b17fef6422855dc` |
| `Requant Wallet_0.5.5_amd64.AppImage` | `b70454e2cf095213c5a1b720d73109a7d37378ed8e297f545a9687f278637c21` |
| `Requant Wallet_0.5.5_amd64.deb` | `8f7402efac24bd620917ba11478145085bd17445de016bbbcdafb398ec3bd9ab` |
| `Requant Wallet_0.5.5_universal.dmg` | `f4d87cfda6df1f266ac6208f6ebd2d4b2a6b2758756b1606644015097741a180` |
| `Requant-Wallet.app.tar.gz` | `5d5697af494328adf3c8a8b061e255baf0918cad922a5892c7959b741893eaf2` |
| `Requant Wallet_0.5.5_x64-setup.exe` | `3e45a056f552279337c8e8bcb1cc4a0106611d401465224150b436b8bd70d301` |
| `Requant-Wallet-Extension_0.5.5_chromium-testnet.zip` | `5a6b360647610bea2fbb9c1582a948e3ffb82aa1dc4850973cdb0592845b0407` |

The complete web asset inventory is in `wallet-build-manifest.json`.

## Package signatures and release limits

Android's unchanged CI signer produced an APK whose v2 signature verified with
one signer. The macOS workflow uses ad-hoc signing (`APPLE_SIGNING_IDENTITY=-`);
the collected app was inspected without launching or installing it. These are
package signatures, not updater/release signatures. Secret values were not
retrieved or printed. No new key, trust change, updater signature, signed web
envelope, extension feed or public release was created.

The original PRs still need an eligible other account's approval and protected
main integration. The existing updater private key is unavailable in this
session. Native installed-app, update and rollback acceptance, independent
security review and store publication remain separate gates. No installed wallet,
real user recovery data, live payment, mainnet setting or RTX 5070 was used.

See `SCOPE.md` for the precise boundaries. The only `git diff --check` warning is
an existing trailing blank line in the unchanged vendored GLib license.
