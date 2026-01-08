import path from "node:path";

import { loadNodeConfig, resolveNodePaths } from "./config.js";
import { ensureIdentity } from "./identity.js";
import { loadDocumentJobSpec } from "./jobs/spec.js";

function usage() {
  // Intentionally minimal; we can switch to a CLI framework later.
  console.log(`mycelium (WIP)

Usage:
  mycelium node start --config <path>
  mycelium job validate --spec <path>
`);
}

function requireFlag(args: string[], flag: string): string {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) {
    throw new Error(`Missing required flag ${flag}`);
  }
  return args[idx + 1];
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    usage();
    process.exit(0);
  }

  const [group, action] = args;

  if (group === "node" && action === "start") {
    const configPath = requireFlag(args, "--config");
    const cfg = loadNodeConfig(configPath);
    const { identityStorePath, dataDir } = resolveNodePaths(cfg);
    const ident = ensureIdentity(identityStorePath);

    console.log("Node ready (not yet running P2P):");
    console.log(`- node_id: ${ident.nodeId}`);
    console.log(`- node_name: ${cfg.identity.node_name ?? "(unset)"}`);
    console.log(`- identity_store: ${identityStorePath}`);
    console.log(`- data_dir: ${dataDir}`);
    console.log(`- listen_addrs: ${cfg.network.listen_addrs.join(", ")}`);
    console.log(`- mdns: ${cfg.network.discovery.mdns}`);
    return;
  }

  if (group === "job" && action === "validate") {
    const specPath = requireFlag(args, "--spec");
    const spec = loadDocumentJobSpec(specPath);
    console.log("Job spec valid:");
    console.log(`- id: ${spec.job.id}`);
    console.log(`- title: ${spec.job.title}`);
    console.log(`- outputs: ${spec.job.outputs.map((o) => `${o.path} (${o.mime})`).join(", ")}`);
    return;
  }

  if (group === "job" && action === "validate" && args.includes("--schema")) {
    // reserved
  }

  console.error(`Unknown command: ${args.map((a) => JSON.stringify(a)).join(" ")}`);
  usage();
  process.exit(2);
}

main().catch((err) => {
  console.error(String(err?.stack ?? err));
  process.exit(1);
});

