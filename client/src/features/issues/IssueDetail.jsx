import { IssueStatusPanel } from "../staff/IssueStatusPanel.jsx";

const statusLabels = {
  reported: "Reported",
  acknowledged: "Acknowledged",
  in_progress: "In progress",
  resolved: "Resolved"
};

export function IssueDetail({ issue, session, onBack, onUpdated }) {
  return (
    <article className="panel issue-detail">
      <button type="button" className="text-button back-button" onClick={onBack}>
        ← All reports
      </button>
      <span className={`status-badge status-${issue.status}`}>
        {statusLabels[issue.status] || issue.status}
      </span>
      <h2>{issue.title}</h2>
      <p>{issue.description}</p>
      <dl>
        <div><dt>Category</dt><dd>{issue.category}</dd></div>
        <div><dt>Location</dt><dd>{issue.location.address}</dd></div>
        <div><dt>Reported by</dt><dd>{issue.reporter?.name || "Community member"}</dd></div>
        <div><dt>Reported</dt><dd>{new Date(issue.createdAt).toLocaleString()}</dd></div>
      </dl>
      {issue.photoUrl && (
        <p>
          <a href={issue.photoUrl} target="_blank" rel="noopener noreferrer">
            Open attached photo (opens an external site)
          </a>
        </p>
      )}
      <h3>Progress</h3>
      <ol className="status-history">
        {issue.statusHistory.map((entry, index) => (
          <li key={`${entry.status}-${entry.changedAt}-${index}`}>
            <strong>{statusLabels[entry.status] || entry.status}</strong>
            <time dateTime={entry.changedAt}>{new Date(entry.changedAt).toLocaleString()}</time>
            {entry.note && <p>{entry.note}</p>}
          </li>
        ))}
      </ol>
      {session?.user.role === "admin" && (
        <IssueStatusPanel
          issue={issue}
          token={session.token}
          onUpdated={onUpdated}
        />
      )}
    </article>
  );
}
