import { useEffect, useMemo, useState } from "react";
import { useBlocker, useNavigate } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { AlertCircle, CheckCircle2, Plus, Save, Send, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ImageUploader } from "./ImageUploader";
import { SectionBuilder } from "./SectionBuilder";
import { LinkManager } from "./LinkManager";
import { isValidSlug, isValidUrl, slugify } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BlogPost, ContentSection, PostStatus, ReferenceLink } from "@/lib/types";
import { toast } from "sonner";
import { usePosts } from "@/lib/posts";

const CATEGORIES = [
  "Craft",
  "Freelancing",
  "Grammar",
  "Productivity",
  "Tech",
  "Culture",
  "Marketing",
  "Personal",
];

const LIMITS = {
  title: 120,
  slug: 80,
  category: 40,
  tag: 25,
  excerpt: 200,
  heading: 100,
  paragraph: 2000,
  quote: 300,
  checklistItem: 120,
  referenceLabel: 80,
};

interface FormState {
  title: string;
  slug: string;
  slugDirty: boolean;
  author: string;
  category: string;
  tags: string[];
  excerpt: string;
  coverImage?: string;
  coverAlt: string;
  sections: ContentSection[];
  links: ReferenceLink[];
  status: PostStatus;
}

function initialFromPost(p?: BlogPost): FormState {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    slugDirty: Boolean(p),
    author: p?.author ?? "",
    category: p?.category ?? "",
    tags: p?.tags ?? [],
    excerpt: p?.excerpt ?? "",
    coverImage: p?.coverImage,
    coverAlt: p?.coverAlt ?? "",
    sections: p?.sections ?? [],
    links: p?.links ?? [],
    status: p?.status ?? "draft",
  };
}

function validate(state: FormState, mode: PostStatus) {
  const errors: Record<string, string> = {};
  const title = state.title.trim();
  if (!title) errors.title = "Title is required";
  else if (title.length < 5) errors.title = "Title must be at least 5 characters";
  else if (title.length > LIMITS.title) errors.title = "Title must be 120 characters or less";

  if (!state.slug.trim()) errors.slug = "Slug is required";
  else if (state.slug.length > LIMITS.slug) errors.slug = "Slug must be 80 characters or less";
  else if (/\s/.test(state.slug)) errors.slug = "Slug cannot contain spaces";
  else if (state.slug.includes("--")) errors.slug = "Slug cannot contain repeated dashes";
  else if (!isValidSlug(state.slug)) errors.slug = "Use lowercase letters, numbers and hyphens";

  if (state.category.length > LIMITS.category) {
    errors.category = "Category must be 40 characters or less";
  }

  if (!state.author.trim()) errors.author = "Author is required";
  if (!state.category.trim()) errors.category = "Category is required";

  if (state.tags.some((t) => t.length > LIMITS.tag)) {
    errors.tags = "Tags must be 25 characters or less";
  }

  const ex = state.excerpt.trim();
  if (!ex) errors.excerpt = "Excerpt is required";
  else if (ex.length < 20) errors.excerpt = "Excerpt must be at least 20 characters";
  else if (ex.length > LIMITS.excerpt) errors.excerpt = "Excerpt must be 200 characters or less";

  if (state.sections.length === 0) errors.sections = "Add at least one content section";

  if (mode === "published" && !state.coverImage) {
    errors.coverImage = "Cover image is required to publish";
  }
  if (state.coverImage && !state.coverAlt.trim()) {
    errors.coverAlt =
      mode === "published"
        ? "Alt text required to publish"
        : "Alt text is required when an image is set";
  }

  // section content validation
  for (const s of state.sections) {
    if ((s.type === "heading" || s.type === "paragraph" || s.type === "quote") && !s.text?.trim()) {
      errors.sections = "Every text section needs content";
      break;
    }
    if (s.type === "heading" && (s.text?.length ?? 0) > LIMITS.heading) {
      errors.sections = "Headings must be 100 characters or less";
      break;
    }
    if (s.type === "paragraph" && (s.text?.length ?? 0) > LIMITS.paragraph) {
      errors.sections = "Paragraphs must be 2000 characters or less";
      break;
    }
    if (s.type === "quote" && (s.text?.length ?? 0) > LIMITS.quote) {
      errors.sections = "Quotes must be 300 characters or less";
      break;
    }
    if (s.type === "image" && !s.imageData) {
      errors.sections = "Every image section needs an image";
      break;
    }
    if (
      s.type === "checklist" &&
      (!s.items || s.items.length === 0 || s.items.some((i) => !i.text.trim()))
    ) {
      errors.sections = "Checklist items cannot be empty";
      break;
    }
    if (s.type === "checklist" && s.items?.some((i) => i.text.length > LIMITS.checklistItem)) {
      errors.sections = "Checklist items must be 120 characters or less";
      break;
    }
  }

  for (const l of state.links) {
    const hasAnyReferenceText = Boolean(l.label.trim() || l.url.trim());
    if (l.label.length > LIMITS.referenceLabel) {
      errors.links = "Reference labels must be 80 characters or less";
      break;
    }
    if (mode === "published" && hasAnyReferenceText && (!l.label.trim() || !l.url.trim())) {
      errors.links = "Reference links need both a label and URL to publish";
      break;
    }
    if (l.url && !isValidUrl(l.url)) {
      errors.links = "Reference URLs must start with http:// or https://";
      break;
    }
  }

  return errors;
}

interface Props {
  initial?: BlogPost;
  onSubmitted?: (post: BlogPost) => void;
}

export function BlogForm({ initial, onSubmitted }: Props) {
  const { createPost, updatePost } = usePosts();
  const navigate = useNavigate();
  const [state, setState] = useState<FormState>(() => initialFromPost(initial));
  const [tagInput, setTagInput] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [validationMode, setValidationMode] = useState<PostStatus>(initial?.status ?? "draft");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setState(initialFromPost(initial));
    setTouched({});
    setSubmitted(false);
    setValidationMode(initial?.status ?? "draft");
    setTagInput("");
    setDirty(false);
  }, [initial]);

  const draftErrors = useMemo(() => validate(state, "draft"), [state]);
  const publishErrors = useMemo(() => validate(state, "published"), [state]);
  const activeErrors = validationMode === "published" ? publishErrors : draftErrors;
  const draftBlocked = Object.keys(draftErrors).length > 0;
  const publishBlocked = Object.keys(publishErrors).length > 0;
  const summary =
    publishBlocked === false
      ? "Ready to publish"
      : draftBlocked === false
        ? "Draft ready to save"
        : "Missing required fields";

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setState((s) => ({ ...s, [key]: value }));
    setDirty(true);
  };

  // auto-slug from title
  useEffect(() => {
    if (!state.slugDirty) {
      setState((s) => ({ ...s, slug: slugify(s.title) }));
    }
  }, [state.title, state.slugDirty]);

  // browser unload guard
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const blocker = useBlocker({
    shouldBlockFn: () => dirty,
    withResolver: true,
  });

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (!t) return;
    if (t.length > LIMITS.tag) {
      toast.error("Tags must be 25 characters or less");
      return;
    }
    if (state.tags.includes(t)) {
      setTagInput("");
      return;
    }
    set("tags", [...state.tags, t]);
    setTagInput("");
  };

  const removeTag = (t: string) =>
    set(
      "tags",
      state.tags.filter((x) => x !== t),
    );

  const handleSubmit = (status: PostStatus) => {
    setValidationMode(status);
    setTouched({
      title: true,
      slug: true,
      author: true,
      category: true,
      excerpt: true,
      coverAlt: true,
      coverImage: true,
      sections: true,
      links: true,
      tags: true,
    });
    setSubmitted(true);
    const nextState: FormState = { ...state, status };
    const errs = validate(nextState, status);
    if (Object.keys(errs).length > 0) {
      toast.error(
        status === "draft"
          ? "Please complete the required draft fields before saving."
          : "Please complete the required publish fields before publishing.",
      );
      return;
    }
    const payload = {
      title: state.title.trim(),
      slug: state.slug.trim(),
      author: state.author.trim(),
      category: state.category.trim(),
      tags: state.tags,
      excerpt: state.excerpt.trim(),
      coverImage: state.coverImage,
      coverAlt: state.coverAlt.trim(),
      sections: state.sections,
      links: state.links.filter((l) => l.label.trim() && l.url.trim()),
      status,
    };

    if (initial) {
      const u = updatePost(initial.id, payload);
      if (!u) {
        toast.error(status === "published" ? "Unable to publish post." : "Unable to save draft.");
        return;
      }
      setDirty(false);
      toast.success(
        status === "published"
          ? initial.status === "published"
            ? "Post updated successfully."
            : "Post published"
          : initial.status === "draft"
            ? "Draft updated successfully."
            : "Draft saved",
      );
      onSubmitted?.(u);
    } else {
      const created = createPost(payload);
      setDirty(false);
      toast.success(status === "published" ? "Post published" : "Draft created successfully.");
      onSubmitted?.(created);
      if (status === "draft") {
        navigate({ to: "/posts/$id/edit", params: { id: created.id } });
      } else {
        navigate({ to: "/posts/$id", params: { id: created.id } });
      }
    }
  };

  const shouldShow = (key: string) => submitted || touched[key] || Boolean(activeErrors[key]);
  const errClass = (key: string) =>
    cn(
      "transition-all",
      shouldShow(key) && activeErrors[key] && "border-destructive focus-visible:ring-destructive",
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Card data-themed-card>
          <CardContent className="space-y-5 p-5 sm:p-6">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <Label htmlFor="title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <span
                  className={cn(
                    "text-[11px] tabular-nums",
                    state.title.length > LIMITS.title
                      ? "text-destructive"
                      : "text-muted-foreground",
                  )}
                >
                  {state.title.length} / {LIMITS.title}
                </span>
              </div>
              <Input
                id="title"
                value={state.title}
                onChange={(e) => set("title", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, title: true }))}
                placeholder="A clear, compelling title"
                className={cn("h-12 font-display text-lg", errClass("title"))}
                aria-invalid={shouldShow("title") && Boolean(activeErrors.title)}
              />
              {shouldShow("title") && activeErrors.title && (
                <p className="text-xs text-destructive">{activeErrors.title}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slug">
                Slug <span className="text-destructive">*</span>
              </Label>
              <div className="flex items-center gap-2 rounded-md border bg-muted/40 px-2.5">
                <span className="text-xs text-muted-foreground">/blog/</span>
                <Input
                  id="slug"
                  value={state.slug}
                  onChange={(e) =>
                    setState((s) => ({ ...s, slug: e.target.value.toLowerCase(), slugDirty: true }))
                  }
                  onBlur={() => setTouched((t) => ({ ...t, slug: true }))}
                  placeholder="my-post"
                  className={cn(
                    "h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0",
                    errClass("slug"),
                  )}
                  aria-invalid={shouldShow("slug") && Boolean(activeErrors.slug)}
                />
                <span
                  className={cn(
                    "shrink-0 text-[11px] tabular-nums",
                    state.slug.length > LIMITS.slug ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {state.slug.length}/{LIMITS.slug}
                </span>
              </div>
              {shouldShow("slug") && activeErrors.slug && (
                <p className="text-xs text-destructive">{activeErrors.slug}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="author">
                  Author <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="author"
                  value={state.author}
                  onChange={(e) => set("author", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, author: true }))}
                  placeholder="Your name"
                  className={errClass("author")}
                />
                {shouldShow("author") && activeErrors.author && (
                  <p className="text-xs text-destructive">{activeErrors.author}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">
                  Category <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="category"
                  list="cp-cats"
                  value={state.category}
                  onChange={(e) => set("category", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, category: true }))}
                  placeholder="Choose or type a category"
                  className={errClass("category")}
                  maxLength={LIMITS.category + 1}
                />
                <p
                  className={cn(
                    "text-[11px] tabular-nums",
                    state.category.length > LIMITS.category
                      ? "text-destructive"
                      : "text-muted-foreground",
                  )}
                >
                  {state.category.length} / {LIMITS.category}
                </p>
                <datalist id="cp-cats">
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                {shouldShow("category") && activeErrors.category && (
                  <p className="text-xs text-destructive">{activeErrors.category}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>
                Tags <span className="text-xs font-normal text-muted-foreground">(optional)</span>
              </Label>
              <div className="flex flex-wrap items-center gap-1.5 rounded-md border bg-background p-2">
                {state.tags.map((t) => (
                  <Badge
                    key={t}
                    variant="secondary"
                    className="wrap-anywhere max-w-full gap-1 pr-1"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      className="rounded-sm p-0.5 hover:bg-muted-foreground/10"
                      aria-label={`Remove tag ${t}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addTag();
                    } else if (e.key === "Backspace" && !tagInput && state.tags.length) {
                      removeTag(state.tags[state.tags.length - 1]);
                    }
                  }}
                  placeholder={state.tags.length ? "" : "Add a tag and press Enter"}
                  className="min-w-[120px] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                {tagInput && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={addTag}
                    className="h-7 gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 text-[11px]">
                {activeErrors.tags ? (
                  <p className="text-destructive">{activeErrors.tags}</p>
                ) : (
                  <p className="text-muted-foreground">
                    Tags can be up to {LIMITS.tag} characters.
                  </p>
                )}
                <span
                  className={cn(
                    "shrink-0 tabular-nums",
                    tagInput.length > LIMITS.tag ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {tagInput.length} / {LIMITS.tag}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <Label htmlFor="excerpt">
                  Excerpt <span className="text-destructive">*</span>
                </Label>
                <span
                  className={cn(
                    "text-[11px] tabular-nums",
                    state.excerpt.length > 200 ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {state.excerpt.length} / {LIMITS.excerpt}
                </span>
              </div>
              <Textarea
                id="excerpt"
                value={state.excerpt}
                onChange={(e) => set("excerpt", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, excerpt: true }))}
                placeholder="A short summary readers see in lists and previews"
                rows={3}
                className={errClass("excerpt")}
                aria-invalid={shouldShow("excerpt") && Boolean(activeErrors.excerpt)}
              />
              {shouldShow("excerpt") && activeErrors.excerpt && (
                <p className="text-xs text-destructive">{activeErrors.excerpt}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-themed-card>
          <CardContent className="space-y-5 p-5 sm:p-6">
            <ImageUploader
              value={state.coverImage}
              alt={state.coverAlt}
              onChange={(v) => set("coverImage", v)}
              onAltChange={(v) => set("coverAlt", v)}
              altError={shouldShow("coverAlt") ? activeErrors.coverAlt : undefined}
              imageError={shouldShow("coverImage") ? activeErrors.coverImage : undefined}
              required={state.status === "published"}
            />
          </CardContent>
        </Card>

        <Card data-themed-card>
          <CardContent className="p-5 sm:p-6">
            <SectionBuilder
              sections={state.sections}
              onChange={(s) => set("sections", s)}
              error={shouldShow("sections") ? activeErrors.sections : undefined}
            />
          </CardContent>
        </Card>

        <Card data-themed-card>
          <CardContent className="p-5 sm:p-6">
            <LinkManager links={state.links} onChange={(l) => set("links", l)} />
            {activeErrors.links && (
              <p className="mt-3 text-xs text-destructive">{activeErrors.links}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Card data-themed-card>
          <CardContent className="flex items-start gap-3 p-5">
            {draftBlocked ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
            )}
            <div className="min-w-0 space-y-1">
              <p
                className={cn(
                  "text-sm font-medium",
                  draftBlocked ? "text-destructive" : "text-foreground",
                )}
              >
                {summary}
              </p>
              <p className="text-xs text-muted-foreground">
                {summary === "Ready to publish"
                  ? "All required draft and publish fields are complete."
                  : summary === "Draft ready to save"
                    ? "Core draft fields are complete. Add a cover image to publish."
                    : "Complete title, slug, author, category, excerpt, and one valid content section."}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-themed-card>
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Publish status</p>
                <p className="text-xs text-muted-foreground">
                  {state.status === "published" ? "Visible to readers" : "Saved as draft"}
                </p>
              </div>
              <Switch
                checked={state.status === "published"}
                onCheckedChange={(v) => {
                  const next = v ? "published" : "draft";
                  setValidationMode(next);
                  set("status", next);
                }}
                aria-label="Toggle published"
              />
            </div>

            <div className="space-y-2 border-t pt-4">
              <Button
                type="button"
                onClick={() => handleSubmit("published")}
                aria-disabled={publishBlocked}
                className={cn("w-full gap-2", publishBlocked && "cursor-not-allowed opacity-60")}
              >
                <Send className="h-4 w-4" />
                {initial ? "Update & Publish" : "Publish Post"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className={cn("w-full gap-2", draftBlocked && "cursor-not-allowed opacity-60")}
                onClick={() => handleSubmit("draft")}
                aria-disabled={draftBlocked}
              >
                <Save className="h-4 w-4" />
                Save Draft
              </Button>
              {publishBlocked && (
                <p className="text-center text-[11px] text-muted-foreground">
                  Resolve required fields before publishing.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-themed-card>
          <CardContent className="space-y-2 p-5 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Publishing checklist</p>
            <ul className="space-y-1.5">
              {[
                ["Title (5+ chars)", !activeErrors.title],
                ["URL-safe slug", !activeErrors.slug],
                ["Author", !activeErrors.author],
                ["Category", !activeErrors.category],
                ["Excerpt (20–200)", !activeErrors.excerpt],
                ["At least one section", !activeErrors.sections],
                [
                  validationMode === "published" ? "Cover image" : "Cover image (optional)",
                  validationMode === "draft" || Boolean(state.coverImage),
                ],
                ["Alt text", !activeErrors.coverAlt],
              ].map(([label, ok]) => (
                <li key={String(label)} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-colors",
                      ok ? "bg-[var(--color-success)]" : "bg-muted-foreground/40",
                    )}
                  />
                  <span className={ok ? "text-foreground" : ""}>{label}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {blocker.status === "blocked" && (
        <AlertDialog open onOpenChange={(o) => !o && blocker.reset()}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
              <AlertDialogDescription>
                You have edits that haven't been saved. Leaving this page will discard them.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => blocker.reset()}>Stay</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setDirty(false);
                  blocker.proceed();
                }}
              >
                Discard
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
