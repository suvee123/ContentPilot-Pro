import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlogForm } from "@/components/BlogForm";
import { EmptyState } from "@/components/EmptyState";
import { usePosts } from "@/lib/posts";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/posts/$id/edit")({
  head: () => ({ meta: [{ title: "Edit Post · ContentPilot" }] }),
  component: EditRoute,
});

function EditRoute() {
  const { id } = Route.useParams();
  const { getPost, ready } = usePosts();
  const post = getPost(id);

  useEffect(() => {
    if (ready && !post) {
      toast.error("Unable to load draft. Please try again.");
    }
  }, [ready, post]);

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
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
          <Link to="/posts/$id" params={{ id: post.id }}>
            <ArrowLeft className="h-4 w-4" /> Back to post
          </Link>
        </Button>
        <h1 className="mt-1 font-display text-3xl font-semibold">Edit post</h1>
      </div>
      <BlogForm initial={post} />
    </div>
  );
}
