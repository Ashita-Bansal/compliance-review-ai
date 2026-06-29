export function AuditPage() {
  return (
    <section className="section-panel">
      <div className="section-heading">
        <h2>Audit Trail</h2>
        <span>Planned</span>
      </div>
      <div className="state-block">
        <strong>Audit API pending</strong>
        <span>The backend already writes audit records. The next backend pass should expose a paginated audit endpoint for this page.</span>
      </div>
    </section>
  );
}
