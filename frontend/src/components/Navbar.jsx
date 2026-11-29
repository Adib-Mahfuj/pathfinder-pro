import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  // NavLink gives us isActive to highlight the current page
  const linkClass = ({ isActive }) =>
    `px-3 py-1 rounded ${
      isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:text-white"
    }`;

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b border-slate-800">
      <div className="flex items-center gap-4">
        <Link to="/" className="text-xl font-bold">
          PathFinder Pro 🧭
        </Link>
        <NavLink to="/" end className={linkClass}>
          Visualizer
        </NavLink>
        {user && (
          <NavLink to="/history" className={linkClass}>
            History
          </NavLink>
        )}
      </div>

      <div className="flex items-center gap-3 text-sm">
        {user ? (
          <>
            <span className="text-slate-300">Hi, {user.name}</span>
            <button
              onClick={logout}
              className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
            <NavLink
              to="/register"
              className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500"
            >
              Sign up
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
}