import { createContext, useContext, useEffect, useState } from "react";
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const login = (t) => { localStorage.setItem("token", t); setToken(t); };
  const logout = () => { localStorage.removeItem("token"); setToken(null); };
  useEffect(() => {
    window.addEventListener("logout", logout);
    return () => window.removeEventListener("logout", logout);
  }, []);
  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>;
}
