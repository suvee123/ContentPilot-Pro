import { createFileRoute } from "@tanstack/react-router";
import { PostsListPage } from "@/components/PostsListPage";
import { usePosts } from "@/lib/posts";

export const Route = createFileRoute("/_authenticated/posts/")({
  head: () => ({ meta: [{ title: "All Posts · ContentPilot" }] }),
  component: () => {
    const { posts } = usePosts();
    return (
      <PostsListPage
        posts={posts}
        title="All posts"
        description="Every draft and published post in your workspace."
      />
    );
  },
});
