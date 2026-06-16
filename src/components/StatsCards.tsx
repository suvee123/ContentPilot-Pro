import { Card, CardContent } from "@/components/ui/card";
import { FileText, FilePen, Globe2, Tags } from "lucide-react";
import type { BlogPost } from "@/lib/types";

export function StatsCards({ posts }: { posts: BlogPost[] }) {
  const total = posts.length;
  const drafts = posts.filter((p) => p.status === "draft").length;
  const published = posts.filter((p) => p.status === "published").length;
  const categories = new Set(posts.map((p) => p.category).filter(Boolean)).size;

  const items = [
    { label: "Total Posts", value: total, icon: FileText, accent: "text-[var(--color-chart-1)]" },
    { label: "Drafts", value: drafts, icon: FilePen, accent: "text-[var(--color-chart-3)]" },
    { label: "Published", value: published, icon: Globe2, accent: "text-[var(--color-chart-2)]" },
    { label: "Categories", value: categories, icon: Tags, accent: "text-[var(--color-chart-5)]" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map((it) => (
        <Card key={it.label} data-themed-card className="border-border/70">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {it.label}
              </p>
              <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{it.value}</p>
            </div>
            <div className={`grid h-10 w-10 place-items-center rounded-lg bg-muted ${it.accent}`}>
              <it.icon className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
