import { useState } from "react";
import { apiRequest } from "../../lib/api.js";

export function AuthPanel({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());

    try {
      const result = await apiRequest(`/auth/${mode === "register" ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(body)
      });
      onAuthenticated(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel auth-panel" aria-labelledby="auth-heading">
      <h2 id="auth-heading">{mode === "register" ? "Create an account" : "Sign in to report"}</h2>
      <p>Sign in to submit a community issue and follow it.</p>
      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <label>
            Name
            <input name="name" autoComplete="name" maxLength="80" required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" maxLength="254" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            minLength="8"
            maxLength="72"
            required
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        className="text-button"
        type="button"
        onClick={() => {
          setMode(mode === "register" ? "login" : "register");
          setError("");
        }}
      >
        {mode === "register" ? "Already have an account? Sign in" : "New here? Create an account"}
      </button>
    </section>
  );
}
