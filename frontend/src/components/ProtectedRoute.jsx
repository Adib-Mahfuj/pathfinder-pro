import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Shows the page only to logged-in users, others are sent to the login page
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-6 text-slate-400">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}