# Wallet combined candidate acceptance — 2026-12-29

This continues C1/C2/C4 and R1/R2/R4 of the launch plan. It qualifies a testnet
build and release preparation, not a public release or mainnet launch.

## Exact source and scope

- Compiled wallet source: `60798d11bbd46ee4925fb5da26f7338a8853395a`; version **0.5.5**.
- Integration branch: `codex/wallet-combined-candidate-20261229`.
- Base main: `9a518ba6c8370580b811b34fac3df1e3b9a0c48c`.
- [PR #17](https://github.com/requant-network/requant-wallet/pull/17): native error display, `11c4b5c8aac8e33509723fd5b0adb06398a8621f`.
- [PR #18](https://github.com/requant-network/requant-wallet/pull/18): dependencies and official GLib fix, `fe009254b56194f21968e94de5a483530174d1f5`.
- [PR #19](https://github.com/requant-network/requant-wallet/pull/19): release provenance, `1a5236de5bcfc40b0e3b936eba9e15a448c1dd2e`; built and reviewed separately from the application candidate.
- Extension source remains `cf2ef6c6652fcacee6c8ada0d24bd2ae12f2fc6e`.

The compiled source above is immutable. A later documentation-only commit on
the integration branch does not change the source identity of these binaries.
No PR was merged and no protected-branch approval was bypassed in this run.

## Completed checks

| Check | Result and evidence |
|---|---|
| Separate-agent review of PR #17/#18 | No blocking findings in scope; vendored GLib checked against all 121 upstream source files |
| Full candidate build | [Run 52571785196](https://github.com/requant-network/requant-wallet/actions/runs/52571785196), successful: macOS universal, Windows x64, Linux x64 AppImage/deb, Android arm64, web, common checks |
| Combined browser checks | [Run 52574724338](https://github.com/requant-network/requant-wallet/actions/runs/52574724338), successful: 77 Rust tests, 39 Node tests, 6 Playwright E2E cases |
| Native macOS smoke | Combined source, isolated ad-hoc app: encrypted test-backup restoration with full address match; exact invalid-address error; outgoing queue remained empty |
| Release tooling | Seven focused tests passed; separate collector fixture verified extraction/digests and rejection of a wrong archive digest |
| Release-tooling CI | [Run 52574095103](https://github.com/requant-network/requant-wallet/actions/runs/52574095103), successful, exact PR #19 source |
| Release-tooling review | Initial Android validation-order issue fixed before output/signing; final scoped review has no blocking findings |
| Real candidate collection | Five exact-run CI archives downloaded once and matched to GitHub digests; 25 extracted files recorded with hashes |

Linux attempt 1 was cancelled while downloading dependencies from a slow Ubuntu
mirror. Only that job was retried, with the same run/source, and attempt 2 passed.
Successful jobs were not rebuilt. This was an infrastructure delay, not a
passing result being substituted for a source failure.

## Release correction

Previously, an operator-supplied wallet commit could label old same-version
installers as a newer build. The new collector requires a completed successful
run with the exact source SHA and allowed event, verifies archive digests and
safe extraction, then records every extracted file. Release preparation checks
the inventory, selected artifacts, web assets and Android package/version
metadata **before** output creation or signing. Existing extension validation
is retained.

The inventory is trusted local download evidence, not a separately signed
GitHub attestation. Its SHA256 is `48ff8452019cbcd2c6049909123c83cfe1d80d09d1098925f067ee7ae366017d`. No production trust key was
used, generated or replaced; no update feeds or signed releases were published.

## Still open

1. Eligible-account approval and merge of PR #17/#18/#19. Agent review does not
   satisfy GitHub branch protection or the broader independent consensus audit.
2. The public native outgoing transfer: on December 29 at 17:10:46 and
   17:15:03 UTC the public testnet remained at height **43318**; the existing
   funding transaction had **0 confirmations**. No duplicate funding or
   outgoing transaction was submitted. Resume against that same transaction.
3. Signing with the existing updater key, which is currently unavailable, then
   installation/update/recovery acceptance of the final signed distributables.
   Ad-hoc macOS signing and CI builds do not qualify those paths.
4. Physical Windows/Linux/Android runtime checks and the remaining launch-plan
   decisions. RTX 5070 work remains explicitly paused by the owner.

Mainnet, real payments, consensus-signature activation, public servers and the
normal installed wallet/profile were unchanged. The isolated acceptance app
was closed after its checks. No extra agents beyond the three assigned were used.

## Retained evidence

- [CI and candidate summary](candidate.json)
- [Exact-run artifact inventory](wallet-build-manifest.json)
- [Distributable hashes, including the separately sourced extension](release-inventory.json)
- [PR #17/#18 review](wallet-pr-review.md)
- [Release provenance review](release-provenance-review.md)

Full sanitized logs and native acceptance reports are retained locally under
`~/Documents/ReQuant-Launch/candidate-2026-12-29/`. Installers and original ZIPs
remain in its `artifacts` and `artifacts.archives` directories, outside Git.
Private fixtures, wallet backups and application profiles are excluded.
