import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, test } from "vitest";

import { loadNodeConfig, resolveNodePaths } from "../src/config.js";

describe("config", () => {
  test("loads YAML and applies defaults", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mycelium-config-"));
    const cfgPath = path.join(tmp, "mycelium.yaml");
    fs.writeFileSync(cfgPath, "identity:\n  node_name: test\n", "utf8");

    const cfg = loadNodeConfig(cfgPath);
    expect(cfg.identity.node_name).toBe("test");
    expect(cfg.network.discovery.mdns).toBe(true);

    const resolved = resolveNodePaths(cfg);
    expect(resolved.identityStorePath.length).toBeGreaterThan(0);
    expect(resolved.dataDir.length).toBeGreaterThan(0);
  });
});

