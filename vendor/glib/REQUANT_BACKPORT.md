# GLib 0.18 compatibility backport

This directory is the crates.io `glib 0.18.5` source archive, with the two-line
upstream fix for `VariantStrIter::impl_get` applied. No other upstream source,
manifest, feature or dependency version was changed. The upstream MIT license is
retained in `LICENSE`.

- Archive: https://static.crates.io/crates/glib/glib-0.18.5.crate
- Archive SHA256: `233daaf6e83ae6a12a52055f568f9d7cf4671dabb78ff9560ab6da230ce00ee5`
- Advisory: https://rustsec.org/advisories/RUSTSEC-2024-0429.html
- Upstream review: https://github.com/gtk-rs/gtk-rs-core/pull/1343
- Upstream fix: https://github.com/gtk-rs/gtk-rs-core/commit/b5a4071e439bef2b5eea76c3aa25e5ae84839e34

The fix passes a mutable output pointer to `g_variant_get_child`. The unpatched
implementation passed an immutable reference that the C function writes through,
which is undefined behavior and can crash optimized builds.

The root `[patch.crates-io]` selects this source for the GTK/WebKit/Tauri stack.
The package intentionally retains version 0.18.5: it is not GLib 0.20 and does not
claim that series' API compatibility. Version-based scanners may still report
the advisory; no ignore entry or misleading version bump has been added.

The `requant-linux-compat` test package exercises string-array iteration in
release mode, including forward/reverse traversal, skipping, Unicode and empty
arrays. CI also compiles the native Linux wallet against the same workspace lock.

Remove this patch, its workspace exclusion and regression package once the
supported Tauri/GTK stack resolves to an upstream fixed version; repeat Linux
build and runtime acceptance then. This backport does not qualify an installer
or replace independent review of the final release candidate.
