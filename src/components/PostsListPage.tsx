import { useMemo, useState } from "react";
import { SearchAndFilters, type SortKey, type StatusFilter } from "@/components/SearchAndFilters";
import { BlogCard } from "@/components/BlogCard";
import { EmptyState } from "@/components/EmptyState";
import type { BlogPost } from "@/lib/types";
import { Link } from "@tanstack/react-router";

interface Props {
  posts: BlogPost[];
  title: string;
  description: string;
  forceStatus?: StatusFilter;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function PostsListPage({
  posts,
  title,
  description,
  forceStatus,
  emptyTitle,
  emptyDescription,
}: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>(forceStatus ?? "all");
  const [sort, setSort] = useState<SortKey>("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = posts;
    const effective = forceStatus ?? status;
    if (effective !== "all") list = list.filter((p) => p.status === effective);
    if (q) {
      list = list.filter((p) =>
        [p.title, p.excerpt, p.category, p.author, ...p.tags].join(" ").toLowerCase().includes(q),
      );
    }
    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case "newest":
          return +new Date(b.updatedAt) - +new Date(a.updatedAt);
        case "oldest":
          return +new Date(a.createdAt) - +new Date(b.createdAt);
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "status":
          return a.status.localeCompare(b.status);
      }
    });
    return sorted;
  }, [posts, query, status, sort, forceStatus]);

  return (
    <div className="mx-auto max-w-7xl min-w-0 space-y-6 overflow-hidden">
      <header className="min-w-0">
        <h1 className="wrap-anywhere font-display text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="wrap-anywhere mt-1 text-sm text-muted-foreground">{description}</p>
      </header>

      <SearchAndFilters
        query={query}
        onQuery={setQuery}
        status={status}
        onStatus={setStatus}
        sort={sort}
        onSort={setSort}
        hideStatus={Boolean(forceStatus)}
      />

      {filtered.length === 0 ? (
        query ? (
          <EmptyState
            title="No matches"
            description={`Nothing matched "${query}". Try a different search.`}
          />
        ) : (
          <EmptyState
            title={emptyTitle ?? "No posts yet"}
            description={emptyDescription ?? "Create your first post to get started."}
            actionLabel="New post"
            actionTo="/posts/new"
          />
        )
      ) : (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <BlogCard key={p.id} post={p} />
          ))}
        </div>
      )}

      <p className="pt-4 text-center text-xs text-muted-foreground">
        Showing {filtered.length} of {posts.length} {posts.length === 1 ? "post" : "posts"}.{" "}
        <Link to="/posts/new" className="underline-offset-2 hover:underline">
          New post
        </Link>
      </p>
    </div>
  );
}
