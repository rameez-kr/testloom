import type { CodegenJobDto } from "@/shared/types/api";

export type CodegenStepRow = { name: string; source: string; done: boolean };

export function parseCodegenSteps(job: CodegenJobDto | null | undefined): CodegenStepRow[] {
  if (!job?.steps_json) return [];
  try {
    return JSON.parse(job.steps_json) as CodegenStepRow[];
  } catch {
    return [];
  }
}
