import { useState } from "react";
import { apiRequest } from "../../lib/api.js";

const categories = ["Roads", "Lighting", "Waste", "Water", "Parks", "Other"];

export function IssueForm({ token, onCreated, onCancel }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    for (const key of ["latitude", "longitude"]) {
      if (!body[key]) delete body[key];
    }

    try {
      const result = await apiRequest("/issues", {
        method: "POST",
        token,
        body: JSON.stringify(body)
      });
      onCreated(result.issue);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <h2>Report a community problem</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Title
          <input name="title" maxLength="120" required />
        </label>
        <label>
          Description
          <textarea name="description" rows="4" maxLength="5000" required />
        </label>
        <label>
          Category
          <select name="category" defaultValue="" required>
            <option value="" disabled>Select a category</option>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>
          Location
          <input name="address" maxLength="300" placeholder="Street, neighborhood, or landmark" required />
        </label>
        <div className="form-row">
          <label>
            Latitude <span className="optional">(optional)</span>
            <input name="latitude" type="number" step="any" min="-90" max="90" />
          </label>
          <label>
            Longitude <span className="optional">(optional)</span>
            <input name="longitude" type="number" step="any" min="-180" max="180" />
          </label>
        </div>
        <label>
          Photo URL <span className="optional">(optional, HTTP/HTTPS)</span>
          <input name="photoUrl" type="url" maxLength="2048" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="button-row">
          <button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit report"}</button>
          <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
