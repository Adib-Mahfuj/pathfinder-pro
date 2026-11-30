import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Logo: a start dot, a path and an end ring (the same markers as the board)
function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <path
        d="M6 20 H14 V8 H22"
        fill="none"
        stroke="var(--color-path)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6" cy="20" r="3.5" fill="var(--color-marker-start)" />
      <circle
        cx="22"
        cy="8"
        r="3"
        fill="none"
        stroke="var(--color-marker-end)"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();

  // The current page gets an accent underline, other links stay quiet
  const linkClass = ({ isActive }) =>
    `border-b-2 py-4 text-sm font-semibold transition-colors ${
      isActive
        ? "border-accent text-ink"
        : "border-transparent text-muted hover:text-ink"
    }`;

  return (
    <header className="border-b border-line bg-surface">
      <nav className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 py-3">
            <Logo />
            <span className="font-display text-xl font-bold tracking-tight">
              PathFinder Pro
            </span>
          </Link>
          <div className="flex items-center gap-6">
            <NavLink to="/" end className={linkClass}>
              Visualizer
            </NavLink>
            {user && (
              <NavLink to="/history" className={linkClass}>
                History
              </NavLink>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          {user ? (
            <>
              <span className="hidden text-muted sm:inline">{user.name}</span>
              <button onClick={logout} className="btn btn-sm btn-quiet">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-sm btn-quiet">
                Log in
              </NavLink>
              <NavLink to="/register" className="btn btn-sm btn-ink">
                Sign up
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}