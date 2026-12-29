import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  artifactFiles,
  fileRecord,
  inventoryName,
  walletArtifactNames,
  walletRepository,
} from "../scripts/release-provenance.mjs";
const version = JSON.parse(readFileSync("package.json", "utf8")).version;
const cli = resolve("node_modules/@tauri-apps/cli/tauri.js");
test("publisher requires the separate extension source commit before touching output", () => {
  const dir = mkdtempSync(join(tmpdir(), "rq-release-args-"));
  try {
    const output = join(dir, "output");
    const result = spawnSync(
      process.execPath,
      [
        "scripts/prepare-update-release.mjs",
        `--input=${dir}`,
        `--output=${output}`,
        "--key=unused-test-path",
        `--commit=${"ab".repeat(20)}`,
      ],
      { encoding: "utf8" },
    );
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /extension-commit/);
    assert.equal(existsSync(output), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test("publisher binds each product to its own reviewed source commit", () => {
  const dir = mkdtempSync(join(tmpdir(), "rq-release-contract-"));
  const env = { ...process.env, TAURI_SIGNING_PRIVATE_KEY_PASSWORD: "" };
  delete env.TAURI_SIGNING_PRIVATE_KEY;
  delete env.TAURI_SIGNING_PRIVATE_KEY_PATH;
  try {
    const input = join(dir, "input"),
      output = join(dir, "output"),
      key = join(dir, "test-release.key");
    mkdirSync(input);
    const generated = spawnSync(
      process.execPath,
      [
        cli,
        "signer",
        "generate",
        "--ci",
        "--password",
        "",
        "--write-keys",
        key,
      ],
      { encoding: "utf8", env },
    );
    assert.equal(generated.status, 0, "Test key generation failed.");
    for (const name of [
      `Requant Wallet_${version}_x64-setup.exe`,
      "Requant-Wallet.app.tar.gz",
      `Requant Wallet_${version}_universal.dmg`,
      `Requant Wallet_${version}_amd64.AppImage`,
      `Requant Wallet_${version}_amd64.deb`,
      "app.apk",
      `Requant-Wallet-Extension_${version}_chromium-testnet.zip`,
    ]) {
      const folder = name.endsWith(".exe")
        ? walletArtifactNames[0]
        : name.endsWith(".dmg") || name.endsWith(".tar.gz")
          ? walletArtifactNames[1]
          : name.endsWith(".AppImage") || name.endsWith(".deb")
            ? walletArtifactNames[2]
            : name.endsWith(".apk")
              ? walletArtifactNames[3]
              : "";
      mkdirSync(join(input, folder), { recursive: true });
      writeFileSync(
        join(input, folder, name),
        "public non-executable packaging fixture",
      );
    }
    writeFileSync(
      join(input, walletArtifactNames[3], "app.apk.metadata.txt"),
      `package: name='network.requant.wallet' versionName='${version}' versionCode='503'`,
    );
    const web = join(input, "requant-web-wallet");
    mkdirSync(web);
    writeFileSync(
      join(web, "index.html"),
      "<html>Public packaging fixture</html>",
    );
    const walletCommit = "ab".repeat(20),
      extensionCommit = "cd".repeat(20);
    writeFileSync(
      join(input, "build-manifest.json"),
      JSON.stringify({
        product: "Requant Wallet Extension",
        network: "testnet",
        version,
        sourceCommit: extensionCommit,
        sha256: createHash("sha256")
          .update(
            readFileSync(
              join(
                input,
                `Requant-Wallet-Extension_${version}_chromium-testnet.zip`,
              ),
            ),
          )
          .digest("hex"),
      }),
    );
    const provenance = {
      schema: 1,
      product: "Requant Wallet",
      repository: walletRepository,
      network: "testnet",
      version,
      sourceCommit: walletCommit,
      run: {
        databaseId: 123,
        headSha: walletCommit,
        event: "workflow_dispatch",
        status: "completed",
        conclusion: "success",
        url: `https://github.com/${walletRepository}/actions/runs/123`,
      },
      artifacts: walletArtifactNames.map((name, i) => ({
        id: i + 1,
        name,
        digest: `sha256:${"01".repeat(32)}`,
        downloadedDigest: `sha256:${"01".repeat(32)}`,
      })),
      files: walletArtifactNames
        .flatMap((name) => artifactFiles(join(input, name)))
        .map((f) => fileRecord(input, f)),
    };
    writeFileSync(join(input, inventoryName), JSON.stringify(provenance));
    const stale = spawnSync(
      process.execPath,
      [
        "scripts/prepare-update-release.mjs",
        `--input=${input}`,
        `--output=${output}`,
        "--key=unused-test-path",
        `--commit=${"ef".repeat(20)}`,
        `--extension-commit=${extensionCommit}`,
      ],
      { encoding: "utf8", env },
    );
    assert.notEqual(stale.status, 0);
    assert.match(stale.stderr, /Wallet CI provenance does not match/);
    assert.equal(
      existsSync(output),
      false,
      "Stale input must be rejected before creating output/signing",
    );
    const androidMetadataPath = join(
      input,
      walletArtifactNames[3],
      "app.apk.metadata.txt",
    );
    const validMetadata = readFileSync(androidMetadataPath, "utf8");
    for (const metadata of [
      `package: name='wrong.package' versionName='${version}' versionCode='503'`,
      "package: name='network.requant.wallet' versionName='99.0.0' versionCode='503'",
      `package: name='network.requant.wallet' versionName='${version}' versionCode='0'`,
    ]) {
      writeFileSync(androidMetadataPath, metadata);
      provenance.files = provenance.files.map((file) =>
        fileRecord(input, join(input, file.path)),
      );
      writeFileSync(join(input, inventoryName), JSON.stringify(provenance));
      const invalidAndroid = spawnSync(
        process.execPath,
        [
          "scripts/prepare-update-release.mjs",
          `--input=${input}`,
          `--output=${output}`,
          "--key=unused-test-path",
          `--commit=${walletCommit}`,
          `--extension-commit=${extensionCommit}`,
        ],
        { encoding: "utf8", env },
      );
      assert.notEqual(invalidAndroid.status, 0);
      assert.match(
        invalidAndroid.stderr,
        /Android package identity\/version mismatch|Invalid Android version code/,
      );
      assert.equal(
        existsSync(output),
        false,
        "Invalid Android metadata must not create output or reach signing",
      );
    }
    writeFileSync(androidMetadataPath, validMetadata);
    provenance.files = provenance.files.map((file) =>
      fileRecord(input, join(input, file.path)),
    );
    writeFileSync(join(input, inventoryName), JSON.stringify(provenance));
    const result = spawnSync(
      process.execPath,
      [
        "scripts/prepare-update-release.mjs",
        `--input=${input}`,
        `--output=${output}`,
        `--key=${key}`,
        `--commit=${walletCommit}`,
        `--extension-commit=${extensionCommit}`,
      ],
      { encoding: "utf8", env },
    );
    assert.equal(result.status, 0, "Fixture release preparation failed.");
    const extension = JSON.parse(
      readFileSync(join(output, "extension.json"), "utf8"),
    );
    const bundleName = `Requant-Web-Wallet_${version}_testnet.rqweb`;
    const webBundle = JSON.parse(
      readFileSync(join(output, bundleName), "utf8"),
    );
    assert.equal(JSON.parse(extension.manifest).source_commit, extensionCommit);
    assert.equal(JSON.parse(webBundle.manifest).source_commit, walletCommit);
    assert.equal(JSON.parse(extension.manifest).product, "extension");
    assert.equal(JSON.parse(webBundle.manifest).product, "web");
    assert.ok(extension.signature.length > 100);
    assert.ok(webBundle.signature.length > 100);
    assert.match(
      readFileSync(join(output, "SHA256SUMS.txt"), "utf8"),
      new RegExp(bundleName.replaceAll(".", "\\.")),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test("publisher rejects mismatched extension CI provenance before output or signing", () => {
  const dir = mkdtempSync(join(tmpdir(), "rq-release-provenance-"));
  try {
    const archive = join(
      dir,
      `Requant-Wallet-Extension_${version}_chromium-testnet.zip`,
    );
    writeFileSync(archive, "public fixture archive");
    const valid = {
      product: "Requant Wallet Extension",
      network: "testnet",
      version,
      sourceCommit: "cd".repeat(20),
      sha256: createHash("sha256").update(readFileSync(archive)).digest("hex"),
    };
    for (const changed of [
      { sourceCommit: "ab".repeat(20) },
      { version: "0.0.1" },
      { network: "mainnet" },
      { product: "different product" },
      { sha256: "00".repeat(32) },
    ]) {
      writeFileSync(
        join(dir, "build-manifest.json"),
        JSON.stringify({ ...valid, ...changed }),
      );
      const output = join(dir, "output");
      const result = spawnSync(
        process.execPath,
        [
          "scripts/prepare-update-release.mjs",
          `--input=${dir}`,
          `--output=${output}`,
          "--key=unused-test-path",
          `--commit=${"ab".repeat(20)}`,
          `--extension-commit=${valid.sourceCommit}`,
        ],
        { encoding: "utf8" },
      );
      assert.notEqual(result.status, 0);
      assert.match(
        result.stderr,
        /Extension CI provenance or ZIP hash mismatch/,
      );
      assert.equal(existsSync(output), false);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
