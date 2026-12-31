import { useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login } = useAuth();
  const [isNew, setNew] = useState(false);
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const field = (name) => ({ value: form[name], required: true, className: "form-control mb-3",
    onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      if (isNew) await api("/users/", { method: "POST", body: form });
      login((await api("/users/token", { method: "POST", form })).access_token);
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="auth">
      <form onSubmit={submit} className="auth-card paper">
        <h1>My Diary</h1>
        <p>Tasks, sheets and notes, kept in your own folders.</p>
        {error && <div className="alert alert-danger">{error}</div>}
        <input placeholder="Username" aria-label="Username" autoComplete="username" {...field("username")} />
        <input placeholder="Password" aria-label="Password" type="password" {...field("password")} />
        <button className="btn btn-ink w-100">{isNew ? "Create account" : "Log in"}</button>
        <button type="button" className="btn btn-link w-100" onClick={() => { setNew(!isNew); setError(""); }}>
          {isNew ? "I already have an account" : "Create a new account"}
        </button>
      </form>
    </main>
  );
}
