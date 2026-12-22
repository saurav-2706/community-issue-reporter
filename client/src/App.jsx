import { useCallback, useEffect, useState } from "react";
import { AuthPanel } from "./features/auth/AuthPanel.jsx";
import { IssueDetail } from "./features/issues/IssueDetail.jsx";
import { IssueForm } from "./features/issues/IssueForm.jsx";
import { IssueList } from "./features/issues/IssueList.jsx";
import { apiRequest } from "./lib/api.js";

const categories = ["Roads", "Lighting", "Waste", "Water", "Parks", "Other"];
const statuses = ["reported", "acknowledged", "in_progress", "resolved"];
const PAGE_SIZE = 10;

export default function App() {
  const [session, setSession] = useState(null);
  const [issues, setIssues] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({ q: "", category: "", status: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError("");
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });
    query.set("page", String(page));
    query.set("limit", String(PAGE_SIZE));
    try {
      const result = await apiRequest(`/issues?${query}`);
      setIssues(result.issues);
      setTotal(result.total);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  async function openIssue(id) {
    setError("");
    try {
      const result = await apiRequest(`/issues/${id}`);
      setSelectedIssue(result.issue);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleCreated(issue) {
    setShowForm(false);
    setSelectedIssue(issue);
    await loadIssues();
  }

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" onClick={(event) => {
          event.preventDefault();
          setSelectedIssue(null);
          setShowForm(false);
        }}>
          <span className="brand-mark" aria-hidden="true">CR</span>
          <span>Community Reports</span>
        </a>
        {session ? (
          <div className="account-actions">
            <span>Hi, {session.user.name}</span>
            <button type="button" className="secondary-button" onClick={() => setSession(null)}>
              Sign out
            </button>
          </div>
        ) : <span className="public-label">Local problems, visible progress</span>}
      </header>

      <main className="main-content">
        <section className="hero">
          <p className="eyebrow">Make your neighborhood better</p>
          <h1>See a problem? Let your community know.</h1>
          <p>Report local issues and follow progress as they get addressed.</p>
        </section>

        {error && <p className="form-error page-error" role="alert">{error}</p>}

        {selectedIssue ? (
          <IssueDetail
            issue={selectedIssue}
            session={session}
            onBack={() => setSelectedIssue(null)}
            onUpdated={setSelectedIssue}
          />
        ) : showForm && session ? (
          <IssueForm
            token={session.token}
            onCreated={handleCreated}
            onCancel={() => setShowForm(false)}
          />
        ) : (
          <>
            <div className="content-heading">
              <div>
                <h2>Community reports</h2>
                <p>Browse issues reported in your area.</p>
              </div>
              {session ? (
                <button type="button" onClick={() => setShowForm(true)}>Report a problem</button>
              ) : null}
            </div>

            <section className="filters" aria-label="Filter reports">
              <label>
                Search
                <input
                  type="search"
                  placeholder="Search reports or locations"
                  value={filters.q}
                  onChange={(event) => updateFilter("q", event.target.value)}
                />
              </label>
              <label>
                Category
                <select
                  value={filters.category}
                  onChange={(event) => updateFilter("category", event.target.value)}
                >
                  <option value="">All categories</option>
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              <label>
                Status
                <select
                  value={filters.status}
                  onChange={(event) => updateFilter("status", event.target.value)}
                >
                  <option value="">All statuses</option>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            {loading ? (
              <p className="empty-state" role="status">Loading community reports…</p>
            ) : <IssueList issues={issues} onSelect={openIssue} />}
            {!loading && totalPages > 1 && (
              <nav className="pagination" aria-label="Report pages">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>
                <span>Page {page} of {totalPages}</span>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </nav>
            )}

            {!session && (
              <AuthPanel onAuthenticated={(result) => {
                setSession(result);
                setError("");
              }} />
            )}
          </>
        )}
      </main>

      <footer className="site-footer">
        Community issues are public. Please do not include private or sensitive personal information.
      </footer>
    </div>
  );
}
