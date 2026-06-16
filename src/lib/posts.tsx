import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { BlogPost } from "./types";
import { storage, uid } from "./storage";
import { useAuth } from "./auth";

interface PostsContextValue {
  posts: BlogPost[];
  ready: boolean;
  createPost: (data: Omit<BlogPost, "id" | "userId" | "createdAt" | "updatedAt">) => BlogPost;
  updatePost: (id: string, patch: Partial<BlogPost>) => BlogPost | null;
  deletePost: (id: string) => void;
  toggleStatus: (id: string) => void;
  getPost: (id: string) => BlogPost | undefined;
  resetMyPosts: () => void;
}

const PostsContext = createContext<PostsContextValue | null>(null);

export function PostsProvider({ children }: { children: ReactNode }) {
  const { user, ready: authReady } = useAuth();
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAllPosts(storage.getPosts());
    setReady(true);
  }, []);

  // Re-read when auth state flips so seeded demo posts show up immediately.
  useEffect(() => {
    if (authReady) setAllPosts(storage.getPosts());
  }, [authReady, user?.id]);

  const persistAll = (next: BlogPost[]) => {
    setAllPosts(next);
    storage.setPosts(next);
  };

  const posts = useMemo(
    () => (user ? allPosts.filter((p) => p.userId === user.id) : []),
    [allPosts, user],
  );

  const value = useMemo<PostsContextValue>(
    () => ({
      posts,
      ready: ready && authReady,
      createPost: (data) => {
        if (!user) throw new Error("Not signed in");
        const t = new Date().toISOString();
        const post: BlogPost = {
          ...data,
          id: uid(),
          userId: user.id,
          createdAt: t,
          updatedAt: t,
        };
        persistAll([post, ...allPosts]);
        return post;
      },
      updatePost: (id, patch) => {
        let updated: BlogPost | null = null;
        const next = allPosts.map((p) => {
          if (p.id !== id) return p;
          if (user && p.userId !== user.id) return p;
          updated = { ...p, ...patch, updatedAt: new Date().toISOString() };
          return updated;
        });
        persistAll(next);
        return updated;
      },
      deletePost: (id) => {
        persistAll(allPosts.filter((p) => p.id !== id));
      },
      toggleStatus: (id) => {
        const next = allPosts.map((p) =>
          p.id === id
            ? {
                ...p,
                status: p.status === "draft" ? ("published" as const) : ("draft" as const),
                updatedAt: new Date().toISOString(),
              }
            : p,
        );
        persistAll(next);
      },
      getPost: (id) => posts.find((p) => p.id === id),
      resetMyPosts: () => {
        if (!user) return;
        persistAll(allPosts.filter((p) => p.userId !== user.id));
      },
    }),
    [posts, allPosts, ready, authReady, user],
  );

  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>;
}

export function usePosts() {
  const ctx = useContext(PostsContext);
  if (!ctx) throw new Error("usePosts must be used inside PostsProvider");
  return ctx;
}
