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

  const input =
    "w-full px-3 py-2 rounded bg-slate-800 border border-slate-600 focus:outline-none focus:border-blue-500";

  return (
    <div className="flex justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm mt-10 p-6 rounded-lg bg-slate-800/60 border border-slate-700 space-y-4"
      >
        <h1 className="text-2xl font-bold">
          {isLogin ? "Welcome back" : "Create your account"}
        </h1>

        {!isLogin && (
          <input
            className={input}
            placeholder="Name"
            value={form.name}
            onChange={update("name")}
            maxLength={100}
            required
          />
        )}
        <input
          className={input}
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={update("email")}
          required
        />
        <input
          className={input}
          type="password"
          placeholder={isLogin ? "Password" : "Password (min 8 characters)"}
          value={form.password}
          onChange={update("password")}
          minLength={isLogin ? undefined : 8}
          maxLength={72}
          required
        />

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 font-semibold disabled:opacity-50"
        >
          {busy ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
        </button>

        <p className="text-sm text-slate-400">
          {isLogin ? "No account yet? " : "Already have an account? "}
          <Link
            to={isLogin ? "/register" : "/login"}
            className="text-blue-400 underline"
          >
            {isLogin ? "Sign up" : "Log in"}
          </Link>
        </p>
      </form>
    </div>
  );
}