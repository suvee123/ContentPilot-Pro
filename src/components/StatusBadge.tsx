import { Badge } from "@/components/ui/badge";
import type { PostStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: PostStatus; className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 border-transparent font-medium",
        status === "published"
          ? "bg-success/15 text-success-foreground [color:var(--color-success)]"
          : "bg-muted text-muted-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "published" ? "bg-[var(--color-success)]" : "bg-muted-foreground/60",
        )}
      />
      {status === "published" ? "Published" : "Draft"}
    </Badge>
  );
}
