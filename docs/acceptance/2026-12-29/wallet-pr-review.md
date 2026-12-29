# Wallet PR #17 / #18 review — 2026-12-29

## Result

**No blocking findings within the reviewed scope.** This is a separate-agent
code review of the changes below. It is not a full wallet/consensus audit and
does not satisfy GitHub's required approval by another eligible account.

Reviewed exact remote heads, both based on
`9a518ba6c8370580b811b34fac3df1e3b9a0c48c`:

| PR | Head | CI observed |
|---|---|---|
| [#17](https://github.com/requant-network/requant-wallet/pull/17) | `11c4b5c8aac8e33509723fd5b0adb06398a8621f` | browser: success |
| [#18](https://github.com/requant-network/requant-wallet/pull/18) | `fe009254b56194f21968e94de5a483530174d1f5` | linux-native and browser: success |

## PR #17: native error messages

- `src/error-message.mjs:2–7` accepts native IPC string rejections and ordinary
  JavaScript `Error` messages, trims empty strings, and falls back without
  serializing arbitrary objects. This retains meaningful failures without
  adding stack traces or arbitrary object fields to the UI.
- `web/src/App.tsx:419` and `:486` apply the helper to the action and recovery
  scan paths. The existing action lock and `finally` cleanup remain intact;
  transaction construction, local signing and persistence are unchanged.
- `src/main.tsx:3` selects this shared web App for the native application.
  `web/src/App.tsx:941` renders the message as a React text child, not HTML.
- `test/error-message.test.mjs:7–33` covers native strings, JavaScript errors,
  empty errors and arbitrary objects. The exact-head browser CI is green.

## PR #18: dependencies and GLib

- `Cargo.toml:7–10` excludes the upstream source package from workspace members
  and patches the GLib dependency through the root workspace. The regression
  package uses the same package identity, with Linux-only dependency/test code.
- Independently compared the Git objects for all **121 upstream files** in
  `vendor/glib` against the published cached `glib-0.18.5.crate` archive after
  verifying SHA256
  `233daaf6e83ae6a12a52055f568f9d7cf4671dabb78ff9560ab6da230ce00ee5`.
  The only changed upstream file is `src/variant_iter.rs`. Its two modifications
  at lines 120 and 127 make the output pointer mutable and pass `&mut p`, matching
  the recorded official fix. The only additional file is `REQUANT_BACKPORT.md`.
  The upstream license, manifest, features and version remain byte-identical.
- `crates/linux-compat/src/lib.rs:13–56` checks real string-array iteration,
  forward/reverse traversal, retained borrowed values, skipping, Unicode,
  exhaustion and oversized indices. These are behavioral regressions, not only
  source-string assertions.
- `.github/workflows/linux-compat.yml:40–46` runs the regression with compiler
  optimizations, builds the frontend and checks the native wallet with the same
  locked dependency graph. Its exact-head Linux x86_64 run passed.
- The remaining manifest/lock changes update Vite, semver, cookie, serde_with,
  its macro dependencies and the necessary serde_json pins. Package metadata and
  lockfiles are consistent; the existing browser CI builds/types-checks the web
  package and exercises its tests. The GLib package version is not inflated to
  hide the advisory, and no advisory ignore is introduced.

## Remaining release limits

1. Review evidence is scoped to the two exact heads separately. The combined
   candidate must still be checked after integration, especially the native
   error UI path. This report does not qualify the two PRs' merged result.
2. The dependency lock update also moves several existing Windows dependency
   edges from `windows-sys 0.60.2` to the already-present `0.61.2`. This is not a
   demonstrated defect, but Linux/browser checks do not qualify Windows;
   final Windows, macOS and Android packages still need their platform checks.
3. Linux native compilation and the optimized library regression are not a
   signed-installer installation/update or desktop UI test. Those release gates,
   the missing updater signing key, and independent GitHub approval stay open.
4. Version-based scanners can still identify GLib 0.18.5 by its version.
   Acceptance of the documented backport must rely on the recorded source and
   provenance, not on claiming that the upstream 0.18 release was patched.

No additional full test suite was rerun for this read-only review: exact-head CI
and existing acceptance evidence were inspected, and the archive/diff comparison
was performed independently. No files in the repository were edited; no PR was
approved or merged; no server, 5070, wallet key or live payment was accessed.
