import { Link } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./StatusBadge";
import type { BlogPost } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { ImageOff } from "lucide-react";

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Link
      to="/posts/$id"
      params={{ id: post.id }}
      className="group block min-w-0 max-w-full focus:outline-none"
      aria-label={`Open ${post.title}`}
    >
      <Card
        data-themed-card
        className="min-w-0 overflow-hidden border-border/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-ring"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.coverAlt ?? ""}
              className="h-full w-full max-w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-muted-foreground">
              <ImageOff className="h-6 w-6" />
            </div>
          )}
          <div className="absolute left-3 top-3">
            <StatusBadge status={post.status} />
          </div>
        </div>
        <CardContent className="min-w-0 space-y-3 p-5">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="wrap-anywhere min-w-0 font-medium text-foreground/80">
              {post.category}
            </span>
            <span>·</span>
            <span className="shrink-0">{formatDate(post.updatedAt)}</span>
          </div>
          <h3 className="wrap-anywhere line-clamp-2 max-w-full whitespace-normal font-display text-lg font-semibold leading-snug text-foreground">
            {post.title}
          </h3>
          <p className="wrap-anywhere line-clamp-2 max-w-full whitespace-normal text-sm text-muted-foreground">
            {post.excerpt}
          </p>
          <div className="flex max-w-full flex-wrap items-center gap-1.5 pt-1">
            {post.tags.slice(0, 3).map((t) => (
              <Badge key={t} variant="secondary" className="wrap-anywhere max-w-full font-normal">
                {t}
              </Badge>
            ))}
            {post.tags.length > 3 && (
              <span className="text-xs text-muted-foreground">+{post.tags.length - 3}</span>
            )}
          </div>
          <div className="flex min-w-0 items-center justify-between pt-2 text-xs text-muted-foreground">
            <span className="wrap-anywhere min-w-0">By {post.author}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
