import fs from "node:fs";

import yaml from "js-yaml";
import { z } from "zod";

export const DocumentJobSpecSchema = z.object({
  protocol_version: z.string(),
  kind: z.literal("document_job"),
  job: z.object({
    id: z.string(),
    title: z.string(),
    problem_statement: z.string(),
    constraints: z.array(z.string()).default([]),
    acceptance_criteria: z.array(z.string()).default([]),
    outputs: z.array(
      z.object({
        path: z.string(),
        mime: z.string(),
      }),
    ),
  }),
  plan_preferences: z
    .object({
      max_iterations: z.number().int().positive().default(4),
      review_required: z.boolean().default(true),
      quality_gate: z
        .object({
          min_critic_score: z.number().min(0).max(1).default(0.8),
        })
        .default({ min_critic_score: 0.8 }),
    })
    .default({ max_iterations: 4, review_required: true, quality_gate: { min_critic_score: 0.8 } }),
  capability_requirements: z
    .object({
      model_provider: z
        .object({
          any_of: z.array(z.string()).min(1),
        })
        .default({ any_of: ["ollama"] }),
      tools: z
        .object({
          optional: z.array(z.string()).default([]),
        })
        .default({ optional: [] }),
    })
    .default({ model_provider: { any_of: ["ollama"] }, tools: { optional: [] } }),
});

export type DocumentJobSpec = z.infer<typeof DocumentJobSpecSchema>;

export function loadDocumentJobSpec(specPath: string): DocumentJobSpec {
  const raw = fs.readFileSync(specPath, "utf8");
  const parsed = yaml.load(raw) ?? {};
  return DocumentJobSpecSchema.parse(parsed);
}

