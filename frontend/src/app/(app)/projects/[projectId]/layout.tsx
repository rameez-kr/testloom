import { ProjectLayoutClient } from "@/features/projects/components/project-layout-client";

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  return <ProjectLayoutClient paramsPromise={params}>{children}</ProjectLayoutClient>;
}
