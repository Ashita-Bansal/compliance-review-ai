import { useQuery } from "@tanstack/react-query";

import { MetricTile } from "../components/MetricTile";
import { EmptyState, ErrorState, LoadingState } from "../components/StateBlocks";
import { listDocuments, listReviews } from "../lib/api";

export function DashboardPage() {
  const documents = useQuery({ queryKey: ["documents"], queryFn: listDocuments });
  const reviews = useQuery({ queryKey: ["reviews"], queryFn: listReviews });

  if (documents.isLoading || reviews.isLoading) {
    return <LoadingState label="Loading dashboard" />;
  }

  if (documents.isError || reviews.isError) {
    return <ErrorState message="Unable to load dashboard data. Confirm the API and migrations are running." />;
  }

  const documentRows = documents.data ?? [];
  const reviewRows = reviews.data ?? [];
  const completedReviews = reviewRows.filter((review) => review.status === "completed").length;
  const highRisk = reviewRows.flatMap((review) => review.findings).filter((finding) => finding.severity === "high" || finding.severity === "critical").length;

  return (
    <section className="page-stack">
      <div className="metrics-grid">
        <MetricTile label="Documents" value={documentRows.length} />
        <MetricTile label="Completed reviews" value={completedReviews} tone="good" />
        <MetricTile label="High-risk findings" value={highRisk} tone={highRisk > 0 ? "risk" : "neutral"} />
        <MetricTile label="Indexed documents" value={documentRows.filter((document) => document.status === "indexed").length} tone="warn" />
      </div>

      {documentRows.length === 0 ? (
        <EmptyState title="No documents yet" detail="Upload a contract, policy, or regulatory document to begin review." />
      ) : (
        <div className="section-panel">
          <div className="section-heading">
            <h2>Recent documents</h2>
            <span>{documentRows.length} total</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Status</th>
                  <th>Uploaded</th>
                </tr>
              </thead>
              <tbody>
                {documentRows.slice(0, 5).map((document) => (
                  <tr key={document.id}>
                    <td>{document.filename}</td>
                    <td>{document.status}</td>
                    <td>{new Date(document.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
