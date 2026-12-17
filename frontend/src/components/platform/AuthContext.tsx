"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  andromedaApi,
  ApiHttpError,
  ConnectionState,
  HealthResponse,
  ModuleStatus,
  UserProfile,
} from "@/lib/api";

interface AuthContextValue {
  token: string | null;
  user: UserProfile | null;
  health: HealthResponse | null;
  modules: ModuleStatus[];
  connectionState: ConnectionState;
  connectionError: string | null;
  theme: "dark" | "light";
  toggleTheme: () => void;
  refreshTelemetry: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<UserProfile>;
  registerAndLogin: (payload: {
    email: string;
    username: string;
    full_name: string;
    password: string;
  }) => Promise<UserProfile>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_STORAGE_KEY = "andromeda_research_token";
const THEME_STORAGE_KEY = "andromeda_workstation_theme";

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [modules, setModules] = useState<ModuleStatus[]>([]);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("connecting");
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      }
      const savedToken = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (savedToken) {
        setToken(savedToken);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const refreshTelemetry = useCallback(async () => {
    try {
      const [h, m] = await Promise.all([
        andromedaApi.getHealth(),
        andromedaApi.getModules(),
      ]);
      setHealth(h);
      setModules(m);
      setConnectionError(null);

      if (h.operational_mode === "emergency_shutdown") {
        setConnectionState("service_unavailable");
        return;
      }

      if (token) {
        try {
          const me = await andromedaApi.getMe(token);
          setUser(me);
          setConnectionState("connected");
        } catch (authErr) {
          if (authErr instanceof ApiHttpError && authErr.statusCode === 401) {
            setToken(null);
            setUser(null);
            try {
              window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
            } catch {
              // Ignore
            }
            setConnectionState("auth_required");
          } else {
            setConnectionState("connected");
          }
        }
      } else {
        setUser(null);
        setConnectionState("auth_required");
      }
    } catch (err) {
      setHealth(null);
      if (err instanceof ApiHttpError && err.statusCode === 503) {
        setConnectionState("service_unavailable");
        setConnectionError(err.message);
      } else {
        setConnectionState("disconnected");
        setConnectionError(
          err instanceof Error
            ? err.message
            : "Backend connection unavailable."
        );
      }
    }
  }, [token]);

  useEffect(() => {
    refreshTelemetry();
  }, [refreshTelemetry]);

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await andromedaApi.login(identifier, password);
      setToken(res.access_token);
      setUser(res.user);
      try {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, res.access_token);
      } catch {
        // Ignore
      }
      setConnectionState(
        health?.operational_mode === "emergency_shutdown"
          ? "service_unavailable"
          : "connected"
      );
      return res.user;
    },
    [health?.operational_mode]
  );

  const registerAndLogin = useCallback(
    async (payload: {
      email: string;
      username: string;
      full_name: string;
      password: string;
    }) => {
      await andromedaApi.register(payload);
      return login(payload.username, payload.password);
    },
    [login]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    try {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore
    }
    if (health && health.operational_mode !== "emergency_shutdown") {
      setConnectionState("auth_required");
    }
  }, [health]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        health,
        modules,
        connectionState,
        connectionError,
        theme,
        toggleTheme,
        refreshTelemetry,
        login,
        registerAndLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function usePlatformAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("usePlatformAuth must be used inside PlatformProvider");
  }
  return ctx;
}
