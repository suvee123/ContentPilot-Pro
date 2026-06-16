import { createFileRoute } from "@tanstack/react-router";
import { PostsListPage } from "@/components/PostsListPage";
import { usePosts } from "@/lib/posts";

export const Route = createFileRoute("/_authenticated/drafts")({
  head: () => ({ meta: [{ title: "Drafts · ContentPilot" }] }),
  component: () => {
    const { posts } = usePosts();
    return (
      <PostsListPage
        posts={posts}
        title="Drafts"
        description="Posts you're still shaping. Nothing here is public."
        forceStatus="draft"
        emptyTitle="No drafts"
        emptyDescription="Start a new draft to capture an idea."
      />
    );
  },
});
