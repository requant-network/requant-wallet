# macOS native wallet acceptance — 2026-12-28

## Scope and build

Wallet 0.5.5, base `9a518ba6c8370580b811b34fac3df1e3b9a0c48c`, with the native-error display fix in this change. macOS 26.6.2 (25G83), Apple Silicon. Release-mode Tauri build with Rust 1.90.0, locked dependencies and two build jobs.

The acceptance bundle uses `network.requant.wallet.acceptance20261228`, a separate product name/window title and application-data directory. Updater artifact creation is disabled for this build. The underlying wallet code, native bridge and UI are unchanged except for the reported error-display fix. The bundle is ad-hoc signed, not Developer ID signed or notarized. This is native functional evidence, not acceptance of the final signed distributable or its update path.

The owner's installed wallet/data were not opened or replaced. Tests used two disposable encrypted CLI wallets. No recovery phrase was displayed. Only the acceptance application's data directory was moved aside for the clean-profile restore; `HOME` was not changed. RTX 5070 was not contacted or used. Public server configuration, release feeds, mainnet, consensus activation and payment modes were not changed.

## Native results

| Check | Result |
|---|---|
| Import encrypted CLI testnet wallet through the native file chooser | Passed; the wallet loaded and the receiving address matched the CLI wallet |
| Verify the public testnet connection and load real incoming activity | Passed; testnet identity verified, faucet transaction shown as 10 RQT pending and 0 spendable |
| Export encrypted backup through the native save dialog | Passed; exported JSON exactly equals the encrypted source wallet; plaintext password absent |
| Restart the application | Passed; selected wallet, receiving address and pending activity persisted |
| Restore the exported backup in an empty native application profile | Passed; same wallet, address and pending activity restored |
| Show the reason for an invalid payment address | Fixed and passed; native string rejection now displays `Enter a complete testnet address.` |
| Attempt a 1 RQT payment while the entire balance is unconfirmed | Passed; `insufficient funds: 0.00000000 spendable, 1.00001000 needed`; no signing or broadcast occurred |

Tests controlled the actual native window through macOS Accessibility/AppleScript. The normal window-automation helper could not launch. The harness initially truncated a trimmed address field when removing a synthetic trailing space; this was corrected to use a disposable trailing character, and the complete address and amount were read back before the final assertion. This harness issue was separate from the product's hidden-error bug.

## Fixed defect

The shared UI only displayed `Error.message`. Tauri IPC can reject with a string, so valid native reasons became the generic `This action could not be completed.` message. The UI now retains nonempty string messages and normal Error messages, while keeping a fallback for empty/unknown objects. The same handling covers recovery-scan failures. No signing, transaction-selection or balance rules changed.

Validation: 3 targeted Node regression tests passed; TypeScript/Vite production build passed; native release-mode build passed. The reported UI failure was rerun on the rebuilt native application and the concrete address/funds errors were visible. No broad repeat of the existing Rust/browser suites was performed.

## Public-network evidence and open checks

The official faucet accepted one request for 10 test RQT:
`ec9be57291ae8ae97dd2b8e4415b9512310425ea0cad409d064b230104dab405`.

Sender: `trq1qssntqlytnarghsk405j8ejf6yp0tagr67806fqhfhsn66ctxq7hqnwu9xz`.
Prepared recipient: `trq1qvs3cua9umss3t37lw63yekvhv7zx6f83zsfrzwm34mh8jf6sfmms2m572q`.

The public testnet height remained 43,318 during the check and the faucet transaction had zero confirmations. The native wallet correctly kept these funds unspendable. **A completed native outgoing transfer and its confirmation are not established by this run.** Resume from these test wallets once the network produces blocks; do not repeat funding or the successful import/recovery checks unnecessarily.

Still open: final signed-candidate installation/update, public native transfer/fee/change/confirmation reconciliation, actual Windows/Linux/Android installation acceptance, and the missing updater signing key. Previous Dec18 CLI → web → extension confirmed transfers remain separate evidence. Independent review remains required; no mainnet release approval is implied.

Disposable secrets and encrypted backups are excluded from this report and Git. Local launch evidence includes UI text/screenshots, public RPC responses, build logs and acceptance configuration.
