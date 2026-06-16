import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  ExternalLink,
  ImageOff,
  Trash2,
  Send,
  Eye,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusBadge } from "./StatusBadge";
import type { BlogPost } from "@/lib/types";
import { formatDate, isValidSlug } from "@/lib/format";
import { usePosts } from "@/lib/posts";
import { storage } from "@/lib/storage";
import { toast } from "sonner";

export function BlogDetail({ post }: { post: BlogPost }) {
  const { deletePost, toggleStatus } = usePosts();
  const navigate = useNavigate();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const sections = useMemo(() => post.sections ?? [], [post.sections]);
  const tags = post.tags ?? [];
  const links = post.links ?? [];
  const title = post.title?.trim() || "Incomplete draft";
  const author = post.author?.trim() || "Incomplete draft";
  const category = post.category?.trim() || "Incomplete draft";
  const excerpt =
    post.excerpt?.trim() || "Incomplete draft. Open the editor to complete the excerpt.";
  const slug = post.slug?.trim() || "incomplete-draft";
  const hasRenderableSection = sections.some((s) => {
    if (s.type === "heading" || s.type === "paragraph" || s.type === "quote") {
      return Boolean(s.text?.trim());
    }
    if (s.type === "image") return Boolean(s.imageData);
    if (s.type === "checklist") return Boolean(s.items?.some((item) => item.text.trim()));
    return false;
  });
  const canPublish =
    post.title?.trim().length >= 5 &&
    Boolean(post.slug?.trim()) &&
    isValidSlug(post.slug) &&
    Boolean(post.author?.trim()) &&
    Boolean(post.category?.trim()) &&
    (post.excerpt?.trim().length ?? 0) >= 20 &&
    hasRenderableSection &&
    Boolean(post.coverImage) &&
    Boolean(post.coverAlt?.trim());

  useEffect(() => {
    const persisted = storage.getChecklistState(post.id);
    const seed: Record<string, boolean> = {};
    for (const s of sections) {
      if (s.type === "checklist") {
        for (const item of s.items ?? []) {
          seed[item.id] = persisted[item.id] ?? item.checked;
        }
      }
    }
    setChecked(seed);
  }, [post.id, sections]);

  const toggleItem = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      storage.setChecklistState(post.id, next);
      return next;
    });
  };

  return (
    <article className="mx-auto w-full max-w-4xl min-w-0 space-y-8 overflow-hidden">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link to="/posts">
            <ArrowLeft className="h-4 w-4" /> Back to posts
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={() => {
              if (post.status === "draft" && !canPublish) {
                toast.error("Complete the required publish fields before publishing.");
                navigate({ to: "/posts/$id/edit", params: { id: post.id } });
                return;
              }
              toggleStatus(post.id);
              toast.success(post.status === "draft" ? "Post published" : "Moved back to drafts");
            }}
          >
            {post.status === "draft" ? (
              <>
                <Send className="h-4 w-4" /> Publish
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" /> Unpublish
              </>
            )}
          </Button>
          <Button size="sm" variant="outline" asChild className="gap-1.5">
            <Link to="/posts/$id/edit" params={{ id: post.id }}>
              <Edit3 className="h-4 w-4" /> Edit
            </Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this post?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently remove "{title}" from your workspace. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    deletePost(post.id);
                    toast.success("Post deleted");
                    navigate({ to: "/posts" });
                  }}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <header className="space-y-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <StatusBadge status={post.status} />
          <span>·</span>
          <span className="wrap-anywhere min-w-0 font-medium text-foreground/80">{category}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Updated {formatDate(post.updatedAt)}
          </span>
        </div>
        <h1 className="wrap-anywhere max-w-full whitespace-normal font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        <p className="wrap-anywhere max-w-full whitespace-normal text-lg text-muted-foreground">
          {excerpt}
        </p>
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>
            By <span className="font-medium text-foreground">{author}</span>
          </span>
          <span>·</span>
          <span className="wrap-anywhere min-w-0">/blog/{slug}</span>
        </div>
      </header>

      {post.coverImage ? (
        <figure className="overflow-hidden rounded-2xl border bg-muted">
          <img
            src={post.coverImage}
            alt={post.coverAlt ?? ""}
            className="aspect-[16/9] h-auto max-w-full object-cover"
          />
          {post.coverAlt && (
            <figcaption className="px-4 py-2 text-xs text-muted-foreground">
              {post.coverAlt}
            </figcaption>
          )}
        </figure>
      ) : (
        <div className="grid aspect-[16/9] w-full place-items-center rounded-2xl border border-dashed bg-muted/40 text-muted-foreground">
          <div className="flex flex-col items-center gap-2">
            <ImageOff className="h-6 w-6" />
            <span className="text-sm">No cover image</span>
          </div>
        </div>
      )}

      <div className="prose-blog max-w-full space-y-5 overflow-hidden">
        {hasRenderableSection ? (
          sections.map((s) => {
            if (s.type === "heading") {
              const Tag = `h${s.level ?? 2}` as "h1" | "h2" | "h3";
              return <Tag key={s.id}>{s.text}</Tag>;
            }
            if (s.type === "paragraph") return <p key={s.id}>{s.text}</p>;
            if (s.type === "quote") return <blockquote key={s.id}>{s.text}</blockquote>;
            if (s.type === "image") {
              return s.imageData ? (
                <figure key={s.id} className="overflow-hidden rounded-xl border">
                  <img
                    src={s.imageData}
                    alt={s.imageAlt ?? ""}
                    className="h-auto max-w-full object-contain"
                  />
                  {s.imageAlt && (
                    <figcaption className="px-3 py-1.5 text-xs text-muted-foreground">
                      {s.imageAlt}
                    </figcaption>
                  )}
                </figure>
              ) : null;
            }
            if (s.type === "checklist") {
              return (
                <ul key={s.id} className="space-y-2 not-prose">
                  {s.items?.map((i) => {
                    const inputId = `cl-${post.id}-${i.id}`;
                    const isChecked = !!checked[i.id];
                    return (
                      <li key={i.id} className="flex min-w-0 items-start gap-3 text-base">
                        <Checkbox
                          id={inputId}
                          checked={isChecked}
                          onCheckedChange={() => toggleItem(i.id)}
                          className="mt-1 shrink-0"
                        />
                        <label
                          htmlFor={inputId}
                          className={`wrap-anywhere min-w-0 cursor-pointer select-none whitespace-normal leading-relaxed ${
                            isChecked ? "text-muted-foreground line-through" : "text-foreground"
                          }`}
                        >
                          {i.text}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              );
            }

            return null;
          })
        ) : (
          <p className="rounded-lg border border-dashed bg-muted/40 p-4 text-sm text-muted-foreground">
            Incomplete draft. Open the editor to add content sections.
          </p>
        )}
      </div>

      {tags.length > 0 && (
        <div className="flex max-w-full flex-wrap gap-2 border-t pt-6">
          {tags.map((t) => (
            <Badge key={t} variant="secondary" className="wrap-anywhere max-w-full font-normal">
              #{t}
            </Badge>
          ))}
        </div>
      )}

      {links.length > 0 && (
        <section className="space-y-3 border-t pt-6">
          <h2 className="font-display text-lg font-semibold">References</h2>
          <ul className="space-y-2">
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wrap-anywhere inline-flex max-w-full items-start gap-1.5 break-all text-sm font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {l.label || l.url}
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="border-t pt-6 text-xs text-muted-foreground">
        Created {formatDate(post.createdAt)} · Last updated {formatDate(post.updatedAt)}
      </footer>
    </article>
  );
}
