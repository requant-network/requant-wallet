import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

export const walletRepository = "requant-network/requant-wallet";
export const inventoryName = "wallet-build-manifest.json";
export const walletArtifactNames = [
  "requant-wallet-windows-x64",
  "requant-wallet-macos-universal",
  "requant-wallet-linux-x64",
  "requant-wallet-android-arm64",
  "requant-web-wallet",
];

export function checkedRun(run, commit) {
  if (
    !/^[a-f0-9]{40}$/.test(commit) ||
    run.headSha !== commit ||
    !Number.isSafeInteger(run.databaseId) ||
    run.databaseId <= 0 ||
    run.status !== "completed" ||
    run.conclusion !== "success" ||
    !["push", "workflow_dispatch"].includes(run.event) ||
    run.url !==
      `https://github.com/${walletRepository}/actions/runs/${run.databaseId}`
  )
    throw new Error(
      "Wallet CI run must be successful and match the exact reviewed source commit.",
    );
  return run;
}

export function fileRecord(root, file) {
  const path = relative(resolve(root), resolve(file)).split(sep).join("/");
  if (
    !path ||
    path.split("/").some((part) => !part || part === "." || part === "..")
  )
    throw new Error("Wallet artifact path escapes its input directory.");
  let current = resolve(root);
  for (const part of path.split("/")) {
    current = join(current, part);
    if (lstatSync(current).isSymbolicLink())
      throw new Error("Wallet artifacts must not contain symlinks.");
  }
  if (!lstatSync(current).isFile())
    throw new Error("Expected a regular wallet artifact.");
  const bytes = readFileSync(current);
  return {
    path,
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
}

export function artifactFiles(root) {
  const files = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink())
        throw new Error("Wallet artifacts must not contain symlinks.");
      const file = join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else files.push(file);
    }
  }
  walk(root);
  return files;
}

export function validateWalletProvenance(input, selected, commit, version) {
  const proof = JSON.parse(readFileSync(join(input, inventoryName), "utf8"));
  if (
    proof.schema !== 1 ||
    proof.product !== "Requant Wallet" ||
    proof.repository !== walletRepository ||
    proof.network !== "testnet" ||
    proof.version !== version ||
    proof.sourceCommit !== commit
  )
    throw new Error(
      "Wallet CI provenance does not match the reviewed source/version.",
    );
  checkedRun(proof.run, commit);
  if (
    !Array.isArray(proof.artifacts) ||
    proof.artifacts.length !== walletArtifactNames.length ||
    walletArtifactNames.some(
      (name) => proof.artifacts.filter((a) => a.name === name).length !== 1,
    ) ||
    proof.artifacts.some(
      (a) =>
        !Number.isSafeInteger(a.id) ||
        a.id <= 0 ||
        !/^sha256:[a-f0-9]{64}$/.test(a.digest) ||
        a.digest !== a.downloadedDigest,
    )
  )
    throw new Error("Wallet artifact archive provenance is incomplete.");
  if (
    !Array.isArray(proof.files) ||
    proof.files.length === 0 ||
    proof.files.length > 20000
  )
    throw new Error("Wallet artifact inventory is missing or oversized.");
  const records = new Map();
  for (const item of proof.files) {
    if (
      typeof item.path !== "string" ||
      item.path.includes("\\") ||
      item.path.startsWith("/") ||
      item.path.split("/").some((p) => !p || p === "." || p === "..") ||
      records.has(item.path)
    )
      throw new Error(
        "Wallet artifact inventory contains an unsafe or duplicate path.",
      );
    if (!walletArtifactNames.includes(item.path.split("/")[0]))
      throw new Error(
        "Wallet artifact inventory contains an unexpected artifact root.",
      );
    const actual = fileRecord(input, join(input, item.path));
    if (actual.bytes !== item.bytes || actual.sha256 !== item.sha256)
      throw new Error(`Wallet artifact hash mismatch: ${item.path}`);
    records.set(item.path, item);
  }
  for (const file of selected) {
    const actual = fileRecord(input, file);
    if (!records.has(actual.path))
      throw new Error(
        `Selected wallet artifact is not covered by CI provenance: ${actual.path}`,
      );
  }
  return proof;
}
