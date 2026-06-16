import { createFileRoute } from "@tanstack/react-router";
import { PostsListPage } from "@/components/PostsListPage";
import { usePosts } from "@/lib/posts";

export const Route = createFileRoute("/_authenticated/published")({
  head: () => ({ meta: [{ title: "Published · ContentPilot" }] }),
  component: () => {
    const { posts } = usePosts();
    return (
      <PostsListPage
        posts={posts}
        title="Published"
        description="Posts you've shipped from this workspace."
        forceStatus="published"
        emptyTitle="Nothing published yet"
        emptyDescription="Publish a draft to see it here."
      />
    );
  },
});
