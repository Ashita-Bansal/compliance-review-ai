import { SeverityBadge } from "./Badges";
import type { RiskFinding } from "../lib/types";

export function FindingPanel({ finding }: { finding: RiskFinding }) {
  return (
    <article className="finding-panel">
      <div className="finding-header">
        <div>
          <p className="eyebrow">{finding.category}</p>
          <h3>{finding.explanation}</h3>
        </div>
        <SeverityBadge severity={finding.severity} />
      </div>
      <div className="recommendation">
        <span>Recommendation</span>
        <p>{finding.recommendation}</p>
      </div>
      <div className="source-list">
        {finding.sources.map((source) => (
          <div className="source-citation" key={source.id}>
            <span>Source chunk {String(source.source_metadata.chunk_index ?? "unknown")}</span>
            <blockquote>{source.quote}</blockquote>
          </div>
        ))}
      </div>
    </article>
  );
}
