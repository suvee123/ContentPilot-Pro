import { useState } from "react";
import { Link as LinkIcon, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uid } from "@/lib/storage";
import { isValidUrl } from "@/lib/format";
import type { ReferenceLink } from "@/lib/types";
import { cn } from "@/lib/utils";

const LABEL_MAX = 80;

interface Props {
  links: ReferenceLink[];
  onChange: (links: ReferenceLink[]) => void;
}

export function LinkManager({ links, onChange }: Props) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const update = (id: string, patch: Partial<ReferenceLink>) =>
    onChange(links.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const add = () => onChange([...links, { id: uid(), label: "", url: "" }]);

  const remove = (id: string) => onChange(links.filter((l) => l.id !== id));

  return (
    <div className="space-y-3">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="min-w-0">
          <Label>
            References & links{" "}
            <span className="text-xs font-normal text-muted-foreground">(optional)</span>
          </Label>
          <p className="wrap-anywhere text-xs text-muted-foreground">
            URLs must start with http:// or https://
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={add} className="gap-1.5">
          <Plus className="h-4 w-4" /> Add link
        </Button>
      </div>
      {links.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/40 px-4 py-6 text-center text-sm text-muted-foreground">
          No references yet. Add sources or further reading.
        </div>
      ) : (
        <ul className="space-y-2">
          {links.map((l) => {
            const urlError = touched[l.id] && l.url && !isValidUrl(l.url);
            return (
              <li
                key={l.id}
                className="rounded-lg border bg-card p-3 transition-colors hover:border-foreground/15"
              >
                <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
                  <div className="min-w-0 space-y-1">
                    <Input
                      value={l.label}
                      onChange={(e) => update(l.id, { label: e.target.value })}
                      placeholder="Label"
                      maxLength={LABEL_MAX + 1}
                      className="wrap-anywhere"
                    />
                    <p
                      className={cn(
                        "text-right text-[11px] tabular-nums",
                        l.label.length > LABEL_MAX ? "text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {l.label.length > LABEL_MAX ? "Label is too long. " : ""}
                      {l.label.length} / {LABEL_MAX}
                    </p>
                  </div>
                  <div className="relative min-w-0">
                    <LinkIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={l.url}
                      onChange={(e) => update(l.id, { url: e.target.value })}
                      onBlur={() => setTouched((t) => ({ ...t, [l.id]: true }))}
                      placeholder="https://example.com/article"
                      className={cn(
                        "wrap-anywhere pl-8",
                        urlError && "border-destructive focus-visible:ring-destructive",
                      )}
                      aria-invalid={Boolean(urlError)}
                    />
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => remove(l.id)}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Remove link"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {urlError && (
                  <p className="mt-1 pl-1 text-xs text-destructive">
                    URL must start with http:// or https://
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
