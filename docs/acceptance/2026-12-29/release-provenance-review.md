# Release provenance review — 2026-12-29

## Result

**No remaining blocking findings in the scoped final revision.**

- Initial revision: `8779f10281d83127f9e10b8db104d1553f8911b8`.
- Final reviewed revision: `1a5236de5bcfc40b0e3b936eba9e15a448c1dd2e`.
- Base: wallet main `9a518ba6c8370580b811b34fac3df1e3b9a0c48c`.
- Scope: trusted local release collection, source/run binding, archive/file
  integrity checks, selection of wallet packages and preflight ordering.

## Finding resolved during review

**P2 — Android identity checks ran after desktop signing.** In the initial
revision, `prepare-update-release.mjs:137–149` could invoke the signer for four
desktop artifacts before rejecting inventory-consistent Android metadata with
the wrong package, version or versionCode at lines 150–158. That contradicted
the documented preflight guarantee and could leave partial signed output.

The final revision moves all three semantic checks to
`scripts/prepare-update-release.mjs:98–106`, before output directory creation
and every signer call. The added regression deliberately recalculates inventory
hashes for wrong package/version/zero-versionCode fixtures, supplies an unused
key path, and requires rejection with **no output directory**. Thus it verifies
semantic preflight rather than merely triggering a hash mismatch. Reviewed the
fix and regression; the reported focused test log contains 7 passed / 0 failed.

## Checks and observations

- `release-provenance.mjs:15–30` requires the exact 40-character source SHA,
  a successful completed run, an allowed non-PR event and the expected
  repository/run URL. The collector also binds the queried run ID and each
  artifact's actual `workflow_run.id` / `head_sha` to that run
  (`collect-release-artifacts.mjs:64–86`). Expired, missing or ambiguous named
  artifact groups are rejected.
- `collect-release-artifacts.mjs:94–108` writes the downloaded ZIP as binary
  data and compares its SHA256 with GitHub's supplied archive digest before
  extraction. Shell interpolation is not used for paths or API arguments.
- The extractor prechecks all ZIP members before extraction: absolute paths,
  dot/traversal components, backslashes, colons, duplicates and symlinks are
  rejected. Entry count and total declared extraction size are bounded
  (`:114–124`). Fresh output/archive directories prevent accidental mixing
  with an earlier download.
- Inventory creation is last: all five archives must be processed and web
  version checked first. Incomplete collection cannot produce the inventory
  required by the publisher (`:130–159`). Original ZIPs remain available for
  evidence.
- `validateWalletProvenance` checks product/repository/network/source/version,
  expected artifact groups and digest agreement. Inventory paths must remain
  under known artifact roots; symlinks and non-regular selected files are
  rejected. Every recorded file is checked for current byte count and hash;
  every selected installer, APK sidecar and web asset must be covered.
- Publisher selections require one match per package type; stale or ambiguous
  extra installers fail instead of silently selecting the first. The nested
  artifact paths used by the existing build workflow are compatible with this
  recursive selection. Extension provenance remains checked separately.

## Real candidate and remaining acceptance

Read-only inspection of run **52571785196** found source
`60798d11bbd46ee4925fb5da26f7338a8853395a`, event `workflow_dispatch`, and the
expected repository URL. At inspection time it was still **in progress**.
The already uploaded Windows, Android and web groups supplied the exact
`name`, `digest`, `workflow_run.id` and `workflow_run.head_sha` fields expected
by the collector. Therefore the metadata contract is compatible, but this
review does **not** claim a successful full collection of that unfinished run.
Wait for the complete successful run and all five groups, then perform the
real collection and retain its digest/inventory evidence.

The offline inventory is explicitly documented as local evidence from a trusted
download, not a separately authenticated GitHub attestation. It protects against
accidental stale, missing or changed inputs under that trust boundary; it is not
a defense against an attacker who can rewrite the release operator's files.
No new key or trust root is introduced.

Review was read-only. No real signing, private keys, live payments, server
changes, GitHub approval or merge occurred. Existing focused tests and collector
fixture evidence were inspected; a full suite was not redundantly rerun.
Independent eligible-account approval and signed-installer acceptance remain
separate release requirements.
