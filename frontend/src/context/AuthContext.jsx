import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setUnauthorizedHandler, tokenStore } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // True while we check a saved token on the first page load
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    // If the server rejects the token later, log out automatically
    setUnauthorizedHandler(logout);

    // Restore the session after a page refresh
    if (!tokenStore.get()) return;
    api
      .me()
      .then(setUser)
      .catch(() => {
        // Invalid token is handled by the unauthorized handler above
      })
      .finally(() => setLoading(false));
  }, [logout]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    tokenStore.set(data.token);
    setUser(data.user);
  };

  const register = async (name, email, password) => {
    const data = await api.register({ name, email, password });
    tokenStore.set(data.token);
    setUser(data.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);