import type { DocumentStatus, ReviewStatus, RiskSeverity } from "../lib/types";

export function StatusBadge({ status }: { status: DocumentStatus | ReviewStatus }) {
  return <span className={`badge status-${status}`}>{status}</span>;
}

export function SeverityBadge({ severity }: { severity: RiskSeverity }) {
  return <span className={`badge severity-${severity}`}>{severity}</span>;
}
