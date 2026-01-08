import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, test } from "vitest";

import { ensureIdentity } from "../src/identity.js";

describe("identity", () => {
  test("is stable when reloaded from disk", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mycelium-ident-"));
    const a = ensureIdentity(dir);
    const b = ensureIdentity(dir);
    expect(a.nodeId).toBe(b.nodeId);
    expect(a.publicKeyPem).toBe(b.publicKeyPem);
  });
});

