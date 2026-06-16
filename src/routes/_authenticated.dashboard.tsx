import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatsCards } from "@/components/StatsCards";
import { BlogCard } from "@/components/BlogCard";
import { EmptyState } from "@/components/EmptyState";
import { usePosts } from "@/lib/posts";

import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · ContentPilot" },
      { name: "description", content: "Overview of your blog drafts and published posts." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { posts } = usePosts();
  const [showAllRecent, setShowAllRecent] = useState(false);

  const recent = useMemo(
    () => [...posts].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)),
    [posts],
  );
  const featured = recent.slice(0, 3);
  const activity = showAllRecent ? recent : recent.slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl min-w-0 space-y-8 overflow-hidden">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Workspace
          </p>
          <h1 className="wrap-anywhere mt-1 whitespace-normal font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your writing desk
          </h1>
          <p className="wrap-anywhere mt-1 text-sm text-muted-foreground">
            {posts.length === 0
              ? "Start your first draft — your work is saved locally to your browser."
              : `${posts.filter((p) => p.status === "draft").length} drafts in progress, ${posts.filter((p) => p.status === "published").length} published.`}
          </p>
        </div>
        <Button asChild className="gap-1.5">
          <Link to="/posts/new">
            <Plus className="h-4 w-4" /> Create New Post
          </Link>
        </Button>
      </header>

      <StatsCards posts={posts} />

      {featured.length > 0 && (
        <section className="min-w-0 space-y-3">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <h2 className="wrap-anywhere min-w-0 font-display text-lg font-semibold">
              Pick up where you left off
            </h2>
            <Button asChild variant="ghost" size="sm" className="gap-1">
              <Link to="/posts">
                All posts <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
          <div className="grid min-w-0 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <BlogCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}

      <section className="grid min-w-0 gap-4 lg:grid-cols-3">
        <Card data-themed-card className="min-w-0 overflow-hidden lg:col-span-2">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-4 flex min-w-0 items-center justify-between gap-3">
              <h2 className="wrap-anywhere min-w-0 font-display text-lg font-semibold">
                Recent activity
              </h2>
              {recent.length > 6 && (
                <Button variant="ghost" size="sm" onClick={() => setShowAllRecent((v) => !v)}>
                  {showAllRecent ? "Show less" : "Show all"}
                </Button>
              )}
            </div>
            {activity.length === 0 ? (
              <EmptyState
                title="No activity yet"
                description="Once you create or edit posts, you'll see them here."
                actionLabel="Create a post"
                actionTo="/posts/new"
              />
            ) : (
              <ul className="divide-y">
                {activity.map((p) => (
                  <li
                    key={p.id}
                    className="flex min-w-0 items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-md bg-muted">
                      {p.coverImage ? (
                        <img src={p.coverImage} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        to="/posts/$id"
                        params={{ id: p.id }}
                        className="wrap-anywhere block whitespace-normal text-sm font-medium hover:underline"
                      >
                        {p.title}
                      </Link>
                      <p className="wrap-anywhere whitespace-normal text-xs text-muted-foreground">
                        {p.category} · Updated {formatDate(p.updatedAt)}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={p.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card data-themed-card className="min-w-0 overflow-hidden">
          <CardContent className="space-y-4 p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold">Quick actions</h2>
            <div className="space-y-2">
              {[
                { to: "/posts/new", label: "Start a new draft", desc: "Blank canvas" },
                { to: "/drafts", label: "Continue a draft", desc: "Your unfinished posts" },
                { to: "/published", label: "Browse published", desc: "Posts you've shipped" },
                { to: "/posts", label: "All posts", desc: "Everything in your workspace" },
              ].map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-lg border bg-background px-3 py-2.5 transition-colors hover:border-foreground/20"
                >
                  <div className="min-w-0">
                    <p className="wrap-anywhere text-sm font-medium">{a.label}</p>
                    <p className="wrap-anywhere text-xs text-muted-foreground">{a.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
