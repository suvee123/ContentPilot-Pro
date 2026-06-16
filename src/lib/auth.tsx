import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "./types";
import { storage, uid } from "./storage";
import { seedDemoPostsIfNeeded } from "./sample-data";

const DEMO_EMAIL = "demo@contentpilot.app";
const DEMO_PASSWORD = "demo12345";

export interface AuthContextValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (data: {
    fullName: string;
    email: string;
    password: string;
  }) => { ok: boolean; error?: string; user?: User };
  logout: () => void;
  updateProfile: (patch: Partial<Omit<User, "id" | "email" | "createdAt" | "password">>) => void;
  changePassword: (current: string, next: string) => { ok: boolean; error?: string };
}

const AuthContext = createContext<AuthContextValue | null>(null);

function ensureDemoUser(): User {
  const users = storage.getUsers();
  let demo = users.find((u) => u.email === DEMO_EMAIL);
  if (!demo) {
    demo = {
      id: "demo-user",
      fullName: "Demo Writer",
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      bio: "Freelance content creator exploring ContentPilot Pro.",
      website: "https://contentpilot.app",
      createdAt: new Date().toISOString(),
    };
    storage.setUsers([demo, ...users]);
  }
  return demo;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    ensureDemoUser();
    const sid = storage.getSession();
    if (sid) {
      const found = storage.getUsers().find((u) => u.id === sid) ?? null;
      setUser(found);
      if (found?.email === DEMO_EMAIL) seedDemoPostsIfNeeded(found.id);
    }
    setReady(true);
  }, []);

  const login: AuthContextValue["login"] = useCallback((email, password) => {
    const users = storage.getUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found || found.password !== password) {
      return { ok: false, error: "Invalid email or password" };
    }
    storage.setSession(found.id);
    setUser(found);
    if (found.email === DEMO_EMAIL) seedDemoPostsIfNeeded(found.id);
    return { ok: true };
  }, []);

  const register: AuthContextValue["register"] = useCallback(({ fullName, email, password }) => {
    const users = storage.getUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "An account with this email already exists" };
    }
    const newUser: User = {
      id: uid(),
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      createdAt: new Date().toISOString(),
    };
    storage.setUsers([newUser, ...users]);
    storage.setSession(newUser.id);
    setUser(newUser);
    return { ok: true, user: newUser };
  }, []);

  const logout = useCallback(() => {
    storage.setSession(null);
    setUser(null);
  }, []);

  const updateProfile: AuthContextValue["updateProfile"] = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next: User = { ...prev, ...patch };
      const users = storage.getUsers().map((u) => (u.id === prev.id ? next : u));
      storage.setUsers(users);
      return next;
    });
  }, []);

  const changePassword: AuthContextValue["changePassword"] = useCallback(
    (current, next) => {
      if (!user) return { ok: false, error: "Not signed in" };
      if (user.password !== current) return { ok: false, error: "Current password is incorrect" };
      if (next.length < 8) return { ok: false, error: "New password must be at least 8 characters" };
      const updated: User = { ...user, password: next };
      const users = storage.getUsers().map((u) => (u.id === user.id ? updated : u));
      storage.setUsers(users);
      setUser(updated);
      return { ok: true };
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, ready, login, register, logout, updateProfile, changePassword }),
    [user, ready, login, register, logout, updateProfile, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export const DEMO_CREDENTIALS = { email: DEMO_EMAIL, password: DEMO_PASSWORD };
