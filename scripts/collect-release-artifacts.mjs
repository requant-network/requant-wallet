// Download a reviewed successful run once, retain archive digests, and create
// an offline inventory. This produces no signatures or update feeds.
import { spawnSync } from "node:child_process";
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import {
  checkedRun,
  fileRecord,
  artifactFiles,
  inventoryName,
  walletArtifactNames,
  walletRepository,
} from "./release-provenance.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const i = arg.indexOf("=");
    return [arg.slice(0, i), arg.slice(i + 1)];
  }),
);
if (
  !/^\d+$/.test(args["--run"] || "") ||
  !/^[a-f0-9]{40}$/.test(args["--commit"] || "") ||
  !/^\d+\.\d+\.\d+$/.test(args["--version"] || "") ||
  !args["--output"]
)
  throw new Error(
    "Use --run=SUCCESSFUL_RUN_ID --commit=REVIEWED_SHA --version=VERSION --output=FRESH_DIRECTORY",
  );
function execute(command, argv, options = {}) {
  const result = spawnSync(command, argv, {
    encoding: "utf8",
    timeout: 300000,
    ...options,
  });
  if (result.error || result.status !== 0)
    throw new Error(
      `${command} failed: ${result.error?.message || result.stderr || result.status}`,
    );
  return result.stdout;
}
const run = checkedRun(
  JSON.parse(
    execute("gh", [
      "run",
      "view",
      args["--run"],
      "--repo",
      walletRepository,
      "--json",
      "databaseId,headSha,status,conclusion,event,url",
    ]),
  ),
  args["--commit"],
);
if (run.databaseId !== Number(args["--run"]))
  throw new Error("Wallet CI run ID mismatch.");
const pages = JSON.parse(
  execute("gh", [
    "api",
    "--paginate",
    "--slurp",
    `repos/${walletRepository}/actions/runs/${run.databaseId}/artifacts?per_page=100`,
  ]),
);
const available = pages.flatMap((page) => page.artifacts);
const artifacts = walletArtifactNames.map((name) => {
  const found = available.filter(
    (artifact) => artifact.name === name && !artifact.expired,
  );
  if (
    found.length !== 1 ||
    !/^sha256:[a-f0-9]{64}$/.test(found[0].digest || "") ||
    found[0].workflow_run?.head_sha !== run.headSha ||
    found[0].workflow_run?.id !== run.databaseId
  )
    throw new Error(`Missing or ambiguous verified CI artifact: ${name}`);
  return found[0];
});
const input = resolve(args["--output"]),
  archives = `${input}.archives`;
if (existsSync(input) || existsSync(archives))
  throw new Error("Use a fresh output directory to avoid mixed builds.");
mkdirSync(archives, { recursive: true });
mkdirSync(input, { recursive: true });
for (const artifact of artifacts) {
  const archive = join(archives, `${artifact.id}.zip`);
  const fd = openSync(archive, "wx");
  try {
    execute(
      "gh",
      ["api", `repos/${walletRepository}/actions/artifacts/${artifact.id}/zip`],
      { stdio: ["ignore", fd, "pipe"] },
    );
  } finally {
    closeSync(fd);
  }
  artifact.downloadedDigest = `sha256:${createHash("sha256").update(readFileSync(archive)).digest("hex")}`;
  if (artifact.downloadedDigest !== artifact.digest)
    throw new Error(`CI archive digest mismatch: ${artifact.name}`);
  execute("python3", [
    "-c",
    `
import pathlib, stat, sys, zipfile
target=pathlib.Path(sys.argv[2])
with zipfile.ZipFile(sys.argv[1]) as archive:
    members=archive.infolist()
    if len(members)>20000 or sum(m.file_size for m in members)>2*1024**3:
        raise ValueError('Oversized artifact archive')
    seen=set()
    for m in members:
        name=m.filename.rstrip('/')
        if not name or name in seen or name.startswith('/') or '\\\\' in name or ':' in name or any(p in ('','.', '..') for p in name.split('/')) or stat.S_ISLNK(m.external_attr >> 16):
            raise ValueError('Unsafe artifact archive path')
        seen.add(name)
    archive.extractall(target)
`,
    archive,
    join(input, artifact.name),
  ]);
}
const webVersion = JSON.parse(
  readFileSync(join(input, "requant-web-wallet/version.json"), "utf8"),
);
if (webVersion.version !== args["--version"])
  throw new Error("Built wallet version does not match the requested release.");
const inventory = {
  schema: 1,
  product: "Requant Wallet",
  repository: walletRepository,
  network: "testnet",
  version: args["--version"],
  sourceCommit: run.headSha,
  run,
  artifacts: artifacts.map(
    ({ id, name, size_in_bytes, digest, downloadedDigest }) => ({
      id,
      name,
      size_in_bytes,
      digest,
      downloadedDigest,
    }),
  ),
  files: artifactFiles(input)
    .map((file) => fileRecord(input, file))
    .sort((a, b) => a.path.localeCompare(b.path)),
};
writeFileSync(
  join(input, inventoryName),
  JSON.stringify(inventory, null, 2) + "\n",
  { flag: "wx" },
);
console.log(
  `Collected ${artifacts.length} wallet CI archives and verified ${inventory.files.length} files at ${input}. No signatures or feeds created.`,
);
