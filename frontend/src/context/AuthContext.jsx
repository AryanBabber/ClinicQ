import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import {
  login as loginApi,
  register as registerApi,
  refresh as refreshApi,
} from "../api/authApi";
import { setAccessToken, setAuthHandlers } from "../api/axiosInstance";

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { email, role }
  const [isLoading, setIsLoading] = useState(true);

  function decodeUser(token) {
    try {
      const payload = jwtDecode(token);
      return { email: payload.sub, role: payload.role };
    } catch {
      return null;
    }
  }

  function applyTokens({ accessToken, refreshToken }) {
    setAccessToken(accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    setUser(decodeUser(accessToken));
  }

  function clearAuth() {
    setAccessToken(null);
    localStorage.removeItem("refreshToken");
    setUser(null);
  }

  async function login(email, password) {
    const response = await loginApi({ email, password });
    applyTokens(response.data);
  }

  async function register(name, email, password) {
    const response = await registerApi({ name, email, password });
    applyTokens(response.data);
  }

  function logout() {
    clearAuth();
  }

  async function handleTokenRefresh() {
    const storedRefreshToken = localStorage.getItem("refreshToken");
    if (!storedRefreshToken) throw new Error("No refresh token available");

    const response = await refreshApi(storedRefreshToken);
    applyTokens(response.data);
    return response.data.accessToken;
  }

  useEffect(() => {
    setAuthHandlers({
      refreshHandler: handleTokenRefresh,
      logoutHandler: clearAuth,
    });

    async function restoreSession() {
      const storedRefreshToken = localStorage.getItem("refreshToken");
      if (!storedRefreshToken) {
        setIsLoading(false);
        return;
      }

      try {
        await handleTokenRefresh();
      } catch {
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
