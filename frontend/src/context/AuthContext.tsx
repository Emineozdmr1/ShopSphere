
"use client";
import { API_BASE_URL } from "@/lib/api";
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

export type User = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  refreshUser: () => Promise<User | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function refreshUser(): Promise<User | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/auth/me`,
      {
        credentials: "include",
      },
    );

    if (!response.ok) {
      setUser(null);
      return null;
    }

    const data = await response.json();
    const currentUser: User = data.user;

    setUser(currentUser);

    return currentUser;
  } catch {
    setUser(null);
    return null;
  }
}

  async function logout() {
    try {
      await fetch(
        `${API_BASE_URL}/auth/logout`,
        {
          method: "POST",
          credentials: "include",
        },
      );
    } finally {
      setUser(null);
    }
  }

  useEffect(() => {
    async function loadUser() {
      await refreshUser();
      setIsLoading(false);
    }

    loadUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth, AuthProvider içerisinde kullanılmalıdır.",
    );
  }

  return context;
}
