import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlogForm } from "@/components/BlogForm";

export const Route = createFileRoute("/_authenticated/posts/new")({
  head: () => ({ meta: [{ title: "New Post · ContentPilot" }] }),
  component: () => (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
            <Link to="/posts">
              <ArrowLeft className="h-4 w-4" /> Back
            </Link>
          </Button>
          <h1 className="mt-1 font-display text-3xl font-semibold">New post</h1>
          <p className="text-sm text-muted-foreground">
            Draft, validate and publish in one focused workspace.
          </p>
        </div>
      </div>
      <BlogForm />
    </div>
  ),
});
