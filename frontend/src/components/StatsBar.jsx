export function StatsBar({ stats }) {
  const byStatus = stats?.byStatus || {};
  return (
    <section className="stats-grid" aria-label="Application pipeline metrics">
      <div className="stat-box">
        <span className="stat-num">{stats?.total ?? 0}</span>
        <span className="stat-lbl">Total Tracked</span>
      </div>
      <div className="stat-box">
        <span className="stat-num">{byStatus.Applied ?? 0}</span>
        <span className="stat-lbl">Applied</span>
      </div>
      <div className="stat-box">
        <span className="stat-num">{byStatus.Interview ?? 0}</span>
        <span className="stat-lbl">Interviews</span>
      </div>
      <div className="stat-box">
        <span className="stat-num">{stats?.responseRate ?? 0}%</span>
        <span className="stat-lbl">Response Rate</span>
      </div>
    </section>
  );
}
