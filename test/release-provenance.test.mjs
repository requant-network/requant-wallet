import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  unlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  checkedRun,
  fileRecord,
  inventoryName,
  validateWalletProvenance,
  walletArtifactNames,
  walletRepository,
} from "../scripts/release-provenance.mjs";

const commit = "ab".repeat(20);
function run(overrides = {}) {
  return {
    databaseId: 123,
    headSha: commit,
    status: "completed",
    conclusion: "success",
    event: "workflow_dispatch",
    url: `https://github.com/${walletRepository}/actions/runs/123`,
    ...overrides,
  };
}
test("wallet provenance requires one successful exact non-PR build", () => {
  assert.equal(checkedRun(run(), commit).databaseId, 123);
  for (const change of [
    { headSha: "cd".repeat(20) },
    { status: "in_progress" },
    { conclusion: "failure" },
    { event: "pull_request" },
  ])
    assert.throws(
      () => checkedRun(run(change), commit),
      /exact reviewed source/,
    );
});

test("wallet provenance checks selected bytes, missing files and source before signing", () => {
  const input = mkdtempSync(join(tmpdir(), "rq-wallet-provenance-"));
  try {
    const file = join(input, "requant-wallet-windows-x64", "wallet.exe");
    mkdirSync(join(input, "requant-wallet-windows-x64"));
    writeFileSync(file, "original public fixture");
    const proof = {
      schema: 1,
      product: "Requant Wallet",
      repository: walletRepository,
      network: "testnet",
      version: "0.5.5",
      sourceCommit: commit,
      run: run(),
      artifacts: walletArtifactNames.map((name, i) => ({
        id: i + 1,
        name,
        digest: `sha256:${"01".repeat(32)}`,
        downloadedDigest: `sha256:${"01".repeat(32)}`,
      })),
      files: [fileRecord(input, file)],
    };
    const manifest = join(input, inventoryName);
    writeFileSync(manifest, JSON.stringify(proof));
    assert.equal(
      validateWalletProvenance(input, [file], commit, "0.5.5").sourceCommit,
      commit,
    );
    assert.throws(
      () => validateWalletProvenance(input, [file], "cd".repeat(20), "0.5.5"),
      /reviewed source/,
    );
    writeFileSync(file, "changed public fixture");
    assert.throws(
      () => validateWalletProvenance(input, [file], commit, "0.5.5"),
      /hash mismatch/,
    );
    unlinkSync(file);
    assert.throws(
      () => validateWalletProvenance(input, [file], commit, "0.5.5"),
      /ENOENT/,
    );
    writeFileSync(file, "original public fixture");
    const extra = join(input, "requant-wallet-windows-x64", "extra.exe");
    writeFileSync(extra, "unrecorded fixture");
    assert.throws(
      () => validateWalletProvenance(input, [file, extra], commit, "0.5.5"),
      /not covered/,
    );
    proof.artifacts[0].downloadedDigest = `sha256:${"02".repeat(32)}`;
    writeFileSync(manifest, JSON.stringify(proof));
    assert.throws(
      () => validateWalletProvenance(input, [file], commit, "0.5.5"),
      /archive provenance/,
    );
  } finally {
    rmSync(input, { recursive: true, force: true });
  }
});
