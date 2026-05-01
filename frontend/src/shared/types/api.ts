/** Mirrors FastAPI JSON shapes */

export type RunStatusDto = "queued" | "running" | "passed" | "failed" | "cancelled";

export type AuthUserDto = {
  id: string;
  email: string;
  name: string;
};

export type OrgDto = {
  id: string;
  name: string;
  slug: string;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  user: AuthUserDto;
  organization: OrgDto;
};

export type ProjectSummaryDto = {
  id: string;
  name: string;
  description: string;
  targetUrl: string;
  lastImportAt: string | null;
  lastGenerationAt: string | null;
  scriptCount: number;
  lastRunStatus: string | null;
};

export type ProjectDetailDto = {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  target_url: string;
  default_runner: string;
  extra_headers_json: string | null;
  secrets_configured: boolean;
  created_at: string;
  updated_at: string;
};

export type EnvironmentDto = {
  project_id: string;
  base_url: string;
  default_runner: string;
  extra_headers_json: string | null;
  secrets_configured: boolean;
};

export type ScriptFileDto = {
  id: string;
  path: string;
  content: string;
  source: string;
  updated_at: string;
};

export type RunDto = {
  id: string;
  project_id: string;
  status: string;
  runner_type: string;
  label: string;
  notes: string | null;
  started_at: string | null;
  finished_at: string | null;
  passed: number;
  failed: number;
  duration_ms: number | null;
  created_at: string;
};

export type CodegenJobDto = {
  id: string;
  project_id: string;
  status: string;
  steps_json: string | null;
  error_message: string | null;
  created_at: string;
  finished_at: string | null;
};

export type ImportJobDto = {
  id: string;
  project_id: string;
  filename: string;
  sheet_name: string | null;
  status: string;
  row_count: number | null;
  error_message: string | null;
  created_at: string;
};

export type RunnerDto = {
  id: string;
  name: string;
  last_heartbeat_at: string | null;
  version: string | null;
  created_at: string;
};

export type RunnerRegisterResponse = {
  id: string;
  name: string;
  install_token: string;
};
