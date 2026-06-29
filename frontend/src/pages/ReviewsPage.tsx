import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { FindingPanel } from "../components/FindingPanel";
import { StatusBadge } from "../components/Badges";
import { EmptyState, ErrorState, LoadingState } from "../components/StateBlocks";
import { listReviews } from "../lib/api";
import type { ReviewRecord } from "../lib/types";

export function ReviewsPage() {
  const [activeReview, setActiveReview] = useState<ReviewRecord | null>(null);
  const reviews = useQuery({ queryKey: ["reviews"], queryFn: listReviews });

  if (reviews.isLoading) {
    return <LoadingState label="Loading reviews" />;
  }

  if (reviews.isError) {
    return <ErrorState message="Unable to load reviews. Confirm the API and database are running." />;
  }

  const rows = reviews.data ?? [];

  return (
    <section className="split-page">
      <div className="section-panel">
        <div className="section-heading">
          <h2>Review jobs</h2>
          <span>{rows.length} jobs</span>
        </div>
        {rows.length === 0 ? (
          <EmptyState title="No reviews yet" detail="Start a review from the Documents page." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Review ID</th>
                  <th>Status</th>
                  <th>Findings</th>
                  <th>Completed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((review) => (
                  <tr key={review.id}>
                    <td>{review.id.slice(0, 8)}</td>
                    <td>
                      <StatusBadge status={review.status} />
                    </td>
                    <td>{review.findings.length}</td>
                    <td>{review.completed_at ? new Date(review.completed_at).toLocaleString() : "Pending"}</td>
                    <td>
                      <button className="link-button" type="button" onClick={() => setActiveReview(review)}>
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <aside className="detail-panel wide-detail">
        {activeReview ? (
          <>
            <p className="eyebrow">Review detail</p>
            <h2>{activeReview.id}</h2>
            <div className="detail-row">
              <span>Status</span>
              <StatusBadge status={activeReview.status} />
            </div>
            <div className="finding-list">
              {activeReview.findings.length === 0 ? (
                <EmptyState title="No findings" detail="This review has not produced findings yet." />
              ) : (
                activeReview.findings.map((finding) => <FindingPanel key={finding.id} finding={finding} />)
              )}
            </div>
          </>
        ) : (
          <EmptyState title="Open a review" detail="Select a review job to inspect risk findings and citations." />
        )}
      </aside>
    </section>
  );
}
