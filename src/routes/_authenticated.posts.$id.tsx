import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { BlogDetail } from "@/components/BlogDetail";
import { EmptyState } from "@/components/EmptyState";
import { usePosts } from "@/lib/posts";

export const Route = createFileRoute("/_authenticated/posts/$id")({
  head: () => ({ meta: [{ title: "Post · ContentPilot" }] }),
  component: PostDetailRoute,
});

function PostDetailRoute() {
  const { id } = Route.useParams();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { getPost, ready } = usePosts();

  if (pathname === `/posts/${id}/edit`) {
    return <Outlet />;
  }

  const post = getPost(id);
  if (!ready)
    return <div className="py-10 text-center text-sm text-muted-foreground">Loading…</div>;
  if (!post) {
    return (
      <EmptyState
        title="Post not found"
        description="This post may have been deleted."
        actionLabel="Back to posts"
        actionTo="/posts"
      />
    );
  }
  return <BlogDetail post={post} />;
}

export { Link };
