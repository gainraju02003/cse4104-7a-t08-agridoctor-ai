import { createContext, useContext, useEffect, useState } from "react";
import {
  getProfile,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/authApi";
import {
  clearTokens,
  getAccessToken,
  getStoredUser,
  setStoredUser,
  setTokens,
} from "../utils/tokenStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getAccessToken()));

  useEffect(() => {
    const handleLogout = () => setUser(null);
    window.addEventListener("auth:logout", handleLogout);
    return () => window.removeEventListener("auth:logout", handleLogout);
  }, []);

  useEffect(() => {
    if (!getAccessToken()) return;
    let active = true;

    getProfile()
      .then((profile) => {
        if (!active) return;
        setStoredUser(profile);
        setUser(profile);
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 401) {
          clearTokens();
          setUser(null);
        } else {
          // Server is down: keep the saved session
          setUser(getStoredUser());
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function updateUser(nextUser) {
    setStoredUser(nextUser);
    setUser(nextUser);
  }

  async function login(identifier, password) {
    const data = await loginUser({ identifier, password });
    setTokens(data);
    updateUser(data.user);
    return data.user;
  }

  function register(payload) {
    return registerUser(payload);
  }

  async function logout() {
    await logoutUser();
    clearTokens();
    setUser(null);
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}