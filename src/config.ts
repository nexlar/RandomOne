import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import yaml from "js-yaml";
import { z } from "zod";

const StringArray = z.array(z.string());

export const NodeConfigSchema = z.object({
  identity: z
    .object({
      store_path: z.string().default("~/.mycelium/identity"),
      node_name: z.string().optional(),
    })
    .default({ store_path: "~/.mycelium/identity" }),

  network: z
    .object({
      listen_addrs: StringArray.default(["0.0.0.0:4949"]),
      discovery: z
        .object({
          mdns: z.boolean().default(true),
        })
        .default({ mdns: true }),
      bootstrap_peers: StringArray.default([]),
      cluster_key: z.string().default("change-me"),
    })
    .default({ listen_addrs: ["0.0.0.0:4949"], discovery: { mdns: true }, bootstrap_peers: [], cluster_key: "change-me" }),

  storage: z
    .object({
      data_dir: z.string().default("~/.mycelium"),
      ledger_snapshot_interval_s: z.number().int().positive().default(10),
      retention_days: z.number().int().positive().default(30),
    })
    .default({ data_dir: "~/.mycelium", ledger_snapshot_interval_s: 10, retention_days: 30 }),

  scheduler: z
    .object({
      max_claims: z.number().int().nonnegative().default(2),
      task_poll_interval_ms: z.number().int().positive().default(500),
      prefer_local_artifacts: z.boolean().default(true),
    })
    .default({ max_claims: 2, task_poll_interval_ms: 500, prefer_local_artifacts: true }),
});

export type NodeConfig = z.infer<typeof NodeConfigSchema>;

export function expandHome(p: string): string {
  if (p.startsWith("~/")) return path.join(os.homedir(), p.slice(2));
  return p;
}

export function loadNodeConfig(configPath: string): NodeConfig {
  const raw = fs.readFileSync(configPath, "utf8");
  const parsed = yaml.load(raw) ?? {};
  return NodeConfigSchema.parse(parsed);
}

export function resolveNodePaths(cfg: NodeConfig) {
  const identityStorePath = expandHome(cfg.identity.store_path);
  const dataDir = expandHome(cfg.storage.data_dir);
  return {
    identityStorePath,
    dataDir,
  };
}

