# Wallet updates

Version 0.4.0 bootstraps updates. Earlier desktop/Android/ZIP builds must be replaced once; they have no updater to receive this release.

- Web checks on startup, return to the tab and every 15 minutes. A new bundle is cached in the background. Activation waits until every open wallet tab reports that no payment, recovery, backup or offline-signing flow is active. It refreshes after 60 seconds idle or an explicit Update wallet action. Closing all wallet tabs also activates the next version normally. Local encrypted wallets and the signed-transaction outbox remain intact.
- Windows, macOS and Linux AppImage check hourly and on return to the app, download in the background, verify the pinned signature and signed version, and install when all wallets are locked and idle. Install update applies it sooner after locking. macOS/Windows may show their native permission dialog.
- Linux DEB uses the same signed feed and downloader. Install update invokes the package installer, which may require administrator permission. No wallet password is sent to the installer.
- Android downloads only an APK from the fixed HTTPS Requant release path. It verifies byte count, SHA-256, package identity, version code/name and the installed app's signing certificate, then uses Android's installer. Android requires permission to install updates from this app and confirmation for each installation. Keep the existing Android signing key.
- Store/managed browser installations use the browser's update service. Ready updates wait until the wallet is locked, approval requests are finished and wallet pages are closed. A ZIP loaded with Load unpacked can only check and offer the new package. Replace files in the same folder and Reload; do not remove the installed extension or change its directory. Chrome Web Store publication is needed for consumer Chrome updates on Windows/macOS. Store migration requires a verified encrypted backup and restore because the extension ID changes.

## Release operation

Run `.github/workflows/build.yml` and extension checks for the release commits. Collect wallet artifacts from the exact successful `push` or `workflow_dispatch` run (a PR synthetic merge is deliberately rejected):

```sh
node scripts/collect-release-artifacts.mjs --run=SUCCESSFUL_WALLET_RUN_ID \
  --commit=FULL_REVIEWED_WALLET_SHA --version=0.5.5 --output=/absolute/fresh-artifacts
```

The collector requires `gh`, Python 3 and GitHub access. It checks the run/source,
verifies each downloaded archive against GitHub's SHA256 digest, safely extracts
only the five expected wallet artifact groups, and writes
`wallet-build-manifest.json` with the run/artifact IDs and per-file hashes.
Original CI archives remain in the sibling `fresh-artifacts.archives` directory.
An incomplete download produces no inventory and cannot be signed. Do not edit
or reconstruct the inventory from an unrelated directory: it is local evidence
of the trusted download, not a separately signed GitHub attestation.

Download the extension ZIP and its CI `build-manifest.json` from its own reviewed
successful run into a separate subdirectory of the collected input. Inspect the
builds and run their tests before signing. `prepare-update-release.mjs` verifies
the wallet inventory's source, version and every selected installer, Android
metadata and web asset before creating output or accessing the signing key.
Old installers cannot be relabelled by only changing `--commit`.


Keep the extension's CI `build-manifest.json` beside its ZIP. The publisher checks its product, network, version, source commit and ZIP hash before creating output or accessing the signing key. Use the actual built commit: pull-request CI can build a synthetic merge commit rather than the branch head. For publication, prefer the successful post-merge `main` run and review that exact commit.

```
node scripts/prepare-update-release.mjs --input=/absolute/artifacts --output=/absolute/new-release --key=/absolute/private-wallet-updater.key --commit=FULL_REVIEWED_SHA --extension-commit=FULL_REVIEWED_EXTENSION_SHA
```

The private updater key is outside Git and remains local. CI does not receive it. Keep a secure backup; changing it breaks the installed updater trust chain. The public verification key is in `src-tauri/tauri.conf.json`; version binding is required. Never embed GitHub credentials in clients or make the repositories public for updates.

Upload the immutable release artifacts to `/downloads/wallet/v0.4.0-testnet/` (substitute the actual version), then publish `desktop.json`, `android.json` and `extension.json` atomically under `/updates/wallet/`. Update feeds must use `Cache-Control: no-store`, JSON content type and HTTPS. Do not serve them with immutable installer caching. Verify public artifact hashes and signatures before switching the feeds. Failed/incomplete builds must never replace a live feed.

Deploy the matching web bundle without removing the downloads or updates directories. Keep its `sw.js`, `version.json` and HTML uncached at the HTTP layer. The worker caches only its fixed public asset list, with a complete revision kept together; RPC responses, encrypted backups and user keys are excluded. Never reuse a version path for different artifacts. Keep the app-data identifier and encrypted storage formats unchanged.

Independent web/extension verification and the installed-client launch flow are documented in [Signed releases](SIGNED_RELEASES.md). A plain website service worker does not provide server-independent integrity.
