import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { user, login, register } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Already logged in (also happens right after a successful login): go home
  if (user) return <Navigate to="/" replace />;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const label = "mb-1.5 block text-sm font-semibold";

  return (
    <main className="mx-auto w-full max-w-md px-6 py-14">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        {isLogin ? "Welcome back" : "Create your account"}
      </h1>
      <p className="mt-2 text-muted">
        {isLogin
          ? "Log in to open your saved boards and run history."
          : "Save your boards and keep a history of every run."}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {!isLogin && (
          <div>
            <label htmlFor="name" className={label}>
              Name
            </label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              className="field"
              value={form.name}
              onChange={update("name")}
              maxLength={100}
              required
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className={label}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="field"
            value={form.email}
            onChange={update("email")}
            required
          />
        </div>

        <div>
          <label htmlFor="password" className={label}>
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            className="field"
            value={form.password}
            onChange={update("password")}
            minLength={isLogin ? undefined : 8}
            maxLength={72}
            required
          />
          {!isLogin && (
            <p className="mt-1.5 text-sm text-muted">Use at least 8 characters.</p>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn btn-primary h-11 w-full"
        >
          {busy ? "Please wait…" : isLogin ? "Log in" : "Sign up"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link
          to={isLogin ? "/register" : "/login"}
          className="font-semibold text-accent underline underline-offset-2"
        >
          {isLogin ? "Sign up" : "Log in"}
        </Link>
      </p>
    </main>
  );
}