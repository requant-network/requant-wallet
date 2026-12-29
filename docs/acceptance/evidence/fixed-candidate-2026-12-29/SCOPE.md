# Fixed testnet candidate scope — 2026-12-29

This work assembles unchanged reviewed topic commits through explicit merge
commits in isolated temporary clones. It does not merge protected `main`, approve
pull requests, publish a release or update feed, or change an installed wallet.
No application changes or conflict resolutions were needed.

The wallet candidate contains PRs #17, #18, #19 and #20. The extension candidate
contains PRs #14 and #15. In particular, both include the offline-import byte and
input limits absent from the older wallet candidate `60798d11`.

Both candidates retain version `0.5.5` and testnet configuration. The candidate
source branch is `codex/fixed-testnet-candidate-20261229` in each repository.
The exact commits, base commits, unchanged PR heads and merge parents are in
`source-manifest.json`.

Only one workflow dispatch was made for each of wallet `build.yml`, wallet
`e2e.yml`, and extension `check.yml`. Existing successful topic checks were not
rerun separately. Local work was limited to Git integration, small metadata
reads, evidence assembly, artifact download and hash/provenance checks.

The first wallet macOS job was cancelled before any steps ran because GitHub
could not acquire a hosted runner and reported macOS arm64 capacity constraints.
Only this job was retried once on the same run/source. Successful jobs were
retained; no runner labels, billing or quotas were changed. The original
cancelled state and GitHub annotations are preserved as attempt-1 evidence.

## Signing boundary

The unchanged wallet workflow uses the existing Android CI signing secrets and
the macOS ad-hoc signing identity. These package signatures are distinct from
updater/release signatures. Secret values were neither retrieved nor printed.
No new key was generated, no key search or trust-root change was performed, and
no updater manifest, signed web envelope, extension feed or public release was
created. The CI Tauri configuration disables updater artifact creation.

## Remaining release gates

- The original pull requests still require approval by an eligible other account
  under repository branch protection. The candidate branch does not bypass that
  gate and is not a protected-main release.
- The existing updater private key is unavailable in this session. This work
  does not attempt to recover or replace it.
- CI success and archive provenance do not establish native installed-app
  acceptance, an independent security audit, or publication readiness.
- No Windows, macOS, Linux, Android or browser installation was replaced. Native
  installation, update and rollback acceptance remains separate work.
- No public testnet payment, real user wallet, mainnet action or RTX 5070 workload
  was used.
- The final CI packages are fresh build outputs. Older candidate artifacts must
  not be relabelled with these new source commits.

The wallet's sole `git diff --check` warning is an existing blank line at EOF in
the vendored `vendor/glib/LICENSE`; the vendor content is preserved unchanged.
