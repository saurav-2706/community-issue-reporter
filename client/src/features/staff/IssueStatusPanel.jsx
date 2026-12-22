import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api.js";

const nextStatuses = {
  reported: ["acknowledged"],
  acknowledged: ["in_progress"],
  in_progress: ["resolved"],
  resolved: []
};

const statusLabels = {
  acknowledged: "Acknowledge",
  in_progress: "Mark in progress",
  resolved: "Resolve"
};

export function IssueStatusPanel({ issue, token, onUpdated }) {
  const availableStatuses = nextStatuses[issue.status] || [];
  const [status, setStatus] = useState(availableStatuses[0] || "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setStatus(availableStatuses[0] || "");
  }, [issue.status]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await apiRequest(`/issues/${issue._id}/status`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ status, note })
      });
      setNote("");
      onUpdated(result.issue);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="staff-panel" aria-labelledby="staff-panel-heading">
      <h3 id="staff-panel-heading">Staff update</h3>
      {availableStatuses.length === 0 ? (
        <p>This report is resolved; no further status changes are available.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label>
            New status
            <select value={status} onChange={(event) => setStatus(event.target.value)} required>
              {availableStatuses.map((nextStatus) => (
                <option key={nextStatus} value={nextStatus}>
                  {statusLabels[nextStatus]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Progress note <span className="optional">(optional)</span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows="3"
              maxLength="1000"
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" disabled={busy || !status}>
            {busy ? "Saving…" : "Update report"}
          </button>
        </form>
      )}
    </section>
  );
}
