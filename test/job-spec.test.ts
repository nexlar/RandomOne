import { describe, expect, test } from "vitest";

import { loadDocumentJobSpec } from "../src/jobs/spec.js";

describe("job spec", () => {
  test("example spec parses", () => {
    const spec = loadDocumentJobSpec("examples/job.document.v1.yaml");
    expect(spec.kind).toBe("document_job");
    expect(spec.job.outputs.length).toBeGreaterThan(0);
  });
});

