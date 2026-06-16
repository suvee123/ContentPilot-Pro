import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { FileQuestion } from "lucide-react";

interface Props {
  title: string;
  description?: string;
  icon?: ReactNode;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, icon, actionLabel, actionTo, onAction }: Props) {
  return (
    <div className="grid min-w-0 max-w-full place-items-center overflow-hidden rounded-xl border border-dashed bg-card/40 px-6 py-16 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
        {icon ?? <FileQuestion className="h-5 w-5" />}
      </div>
      <h3 className="wrap-anywhere mt-4 max-w-full font-display text-lg font-semibold">{title}</h3>
      {description && (
        <p className="wrap-anywhere mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {actionLabel && (actionTo || onAction) && (
        <div className="mt-4">
          {actionTo ? (
            <Button asChild>
              <Link to={actionTo}>{actionLabel}</Link>
            </Button>
          ) : (
            <Button onClick={onAction}>{actionLabel}</Button>
          )}
        </div>
      )}
    </div>
  );
}
