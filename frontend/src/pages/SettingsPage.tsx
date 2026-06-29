export function SettingsPage() {
  return (
    <section className="section-panel">
      <div className="section-heading">
        <h2>Settings</h2>
        <span>Draft</span>
      </div>
      <div className="settings-grid">
        <div className="setting-row">
          <span>API base URL</span>
          <strong>{import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000"}</strong>
        </div>
        <div className="setting-row">
          <span>Frontend runtime</span>
          <strong>Docker + Vite</strong>
        </div>
        <div className="setting-row">
          <span>Review mode</span>
          <strong>Draft placeholder analysis</strong>
        </div>
      </div>
    </section>
  );
}
