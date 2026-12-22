const statusLabels = {
  reported: "Reported",
  acknowledged: "Acknowledged",
  in_progress: "In progress",
  resolved: "Resolved"
};

export function IssueList({ issues, onSelect }) {
  if (issues.length === 0) {
    return <p className="empty-state">No reports match these filters yet.</p>;
  }

  return (
    <div className="issue-list">
      {issues.map((issue) => (
        <button
          className="issue-card"
          key={issue._id}
          type="button"
          onClick={() => onSelect(issue._id)}
        >
          <span className={`status-badge status-${issue.status}`}>
            {statusLabels[issue.status] || issue.status}
          </span>
          <h3>{issue.title}</h3>
          <p>{issue.description}</p>
          <span className="issue-meta">{issue.category} · {issue.location.address}</span>
          <span className="issue-meta">
            Reported by {issue.reporter?.name || "Community member"} ·{" "}
            {new Date(issue.createdAt).toLocaleDateString()}
          </span>
        </button>
      ))}
    </div>
  );
}
