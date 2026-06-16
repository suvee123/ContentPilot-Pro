import type { BlogPost, User } from "./types";

const KEYS = {
  posts: "cp.posts",
  users: "cp.users",
  session: "cp.session",
  theme: "cp.theme",
  sidebar: "cp.sidebar",
  seededDemo: "cp.seeded.demo",
  checklist: (postId: string) => `cp.checklist.${postId}`,
} as const;

const isBrowser = () => typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function remove(key: string) {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export const storage = {
  keys: KEYS,
  getPosts: () => read<BlogPost[]>(KEYS.posts, []),
  setPosts: (p: BlogPost[]) => write(KEYS.posts, p),

  getUsers: () => read<User[]>(KEYS.users, []),
  setUsers: (u: User[]) => write(KEYS.users, u),

  getSession: () => read<string | null>(KEYS.session, null),
  setSession: (id: string | null) =>
    id ? write(KEYS.session, id) : remove(KEYS.session),

  getTheme: () => read<string>(KEYS.theme, "system"),
  setTheme: (t: string) => write(KEYS.theme, t),

  getSidebar: () => read<boolean>(KEYS.sidebar, true),
  setSidebar: (open: boolean) => write(KEYS.sidebar, open),

  isDemoSeeded: () => read<boolean>(KEYS.seededDemo, false),
  markDemoSeeded: () => write(KEYS.seededDemo, true),

  getChecklistState: (postId: string) =>
    read<Record<string, boolean>>(KEYS.checklist(postId), {}),
  setChecklistState: (postId: string, state: Record<string, boolean>) =>
    write(KEYS.checklist(postId), state),
};

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
