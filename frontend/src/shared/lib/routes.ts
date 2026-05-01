export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  projects: "/projects",
  projectNew: "/projects/new",
  project: (projectId: string) => `/projects/${projectId}`,
  projectImport: (projectId: string) => `/projects/${projectId}/import`,
  projectEnvironment: (projectId: string) =>
    `/projects/${projectId}/environment`,
  projectGenerate: (projectId: string) => `/projects/${projectId}/generate`,
  projectScripts: (projectId: string) => `/projects/${projectId}/scripts`,
  projectScriptEditor: (projectId: string) =>
    `/projects/${projectId}/scripts/editor`,
  projectRuns: (projectId: string) => `/projects/${projectId}/runs`,
  projectRunNew: (projectId: string) => `/projects/${projectId}/runs/new`,
  projectRun: (projectId: string, runId: string) =>
    `/projects/${projectId}/runs/${runId}`,
  settings: "/settings",
  settingsRunners: "/settings/runners",
} as const;
