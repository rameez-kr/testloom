import type { RunStatusDto } from "@/shared/types/api";
import { Badge } from "@/shared/ui/badge";

export function RunStatusBadge({ status }: { status: RunStatusDto | string }) {
  const s = status as RunStatusDto;
  switch (s) {
    case "passed":
      return <Badge tone="success">Passed</Badge>;
    case "failed":
      return <Badge tone="danger">Failed</Badge>;
    case "running":
      return <Badge tone="info">Running</Badge>;
    case "queued":
      return <Badge tone="warning">Queued</Badge>;
    case "cancelled":
      return <Badge tone="neutral">Cancelled</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}
