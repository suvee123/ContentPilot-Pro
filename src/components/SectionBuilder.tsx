import { useRef } from "react";
import {
  ArrowDown,
  ArrowUp,
  Heading2,
  Image as ImageIcon,
  ListChecks,
  Pilcrow,
  Plus,
  Quote,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { uid } from "@/lib/storage";
import type { ContentSection, SectionType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;
const LIMITS = {
  heading: 100,
  paragraph: 2000,
  quote: 300,
  checklistItem: 120,
};

interface Props {
  sections: ContentSection[];
  onChange: (sections: ContentSection[]) => void;
  error?: string;
}

const labels: Record<SectionType, string> = {
  heading: "Heading",
  paragraph: "Paragraph",
  quote: "Quote",
  image: "Image",
  checklist: "Checklist",
};

const icons: Record<SectionType, typeof Pilcrow> = {
  heading: Heading2,
  paragraph: Pilcrow,
  quote: Quote,
  image: ImageIcon,
  checklist: ListChecks,
};

export function SectionBuilder({ sections, onChange, error }: Props) {
  const addSection = (type: SectionType) => {
    const base: ContentSection = { id: uid(), type };
    if (type === "heading") base.level = 2;
    if (type === "checklist") base.items = [{ id: uid(), text: "", checked: false }];
    onChange([...sections, base]);
  };

  const update = (id: string, patch: Partial<ContentSection>) =>
    onChange(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const remove = (id: string) => onChange(sections.filter((s) => s.id !== id));

  const move = (id: string, dir: -1 | 1) => {
    const i = sections.findIndex((s) => s.id === id);
    if (i < 0) return;
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const next = sections.slice();
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <Label>
            Content sections <span className="text-destructive">*</span>
          </Label>
          <p className="text-xs text-muted-foreground">
            Build your post from rich blocks. Reorder, edit or remove any section.
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="sm" variant="outline" className="gap-1.5">
              <Plus className="h-4 w-4" /> Add section
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {(Object.keys(labels) as SectionType[]).map((t) => {
              const Icon = icons[t];
              return (
                <DropdownMenuItem key={t} onClick={() => addSection(t)}>
                  <Icon className="mr-2 h-4 w-4" />
                  {labels[t]}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {sections.length === 0 ? (
        <div
          className={cn(
            "rounded-lg border border-dashed bg-muted/40 px-4 py-10 text-center text-sm text-muted-foreground",
            error && "border-destructive bg-destructive/5 text-destructive",
          )}
        >
          {error ?? "Add your first section to start writing."}
        </div>
      ) : (
        <ul className="max-w-full space-y-3">
          {sections.map((s, i) => (
            <SectionRow
              key={s.id}
              section={s}
              index={i}
              total={sections.length}
              onUpdate={(patch) => update(s.id, patch)}
              onRemove={() => remove(s.id)}
              onMove={(d) => move(s.id, d)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function SectionRow({
  section,
  index,
  total,
  onUpdate,
  onRemove,
  onMove,
}: {
  section: ContentSection;
  index: number;
  total: number;
  onUpdate: (patch: Partial<ContentSection>) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const Icon = icons[section.type];
  return (
    <li className="group max-w-full overflow-hidden rounded-lg border bg-card p-4 shadow-sm transition-colors hover:border-foreground/20">
      <div className="mb-3 flex min-w-0 items-center gap-2">
        <div className="grid h-7 w-7 place-items-center rounded-md bg-muted text-muted-foreground">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <span className="wrap-anywhere min-w-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {labels[section.type]}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            aria-label="Move up"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            aria-label="Move down"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={onRemove}
            aria-label="Remove section"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <SectionEditor section={section} onUpdate={onUpdate} />
    </li>
  );
}

function SectionEditor({
  section,
  onUpdate,
}: {
  section: ContentSection;
  onUpdate: (patch: Partial<ContentSection>) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  if (section.type === "heading") {
    return (
      <div className="space-y-1.5">
        <div className="flex min-w-0 gap-2">
          <Select
            value={String(section.level ?? 2)}
            onValueChange={(v) => onUpdate({ level: Number(v) as 1 | 2 | 3 })}
          >
            <SelectTrigger className="w-24 shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">H1</SelectItem>
              <SelectItem value="2">H2</SelectItem>
              <SelectItem value="3">H3</SelectItem>
            </SelectContent>
          </Select>
          <Input
            value={section.text ?? ""}
            onChange={(e) => onUpdate({ text: e.target.value })}
            placeholder="Heading text"
            maxLength={LIMITS.heading + 1}
            className="min-w-0 font-display text-base font-semibold"
          />
        </div>
        <LimitNote value={section.text ?? ""} max={LIMITS.heading} label="Heading" />
      </div>
    );
  }
  if (section.type === "paragraph") {
    return (
      <div className="space-y-1.5">
        <Textarea
          value={section.text ?? ""}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="Write your paragraph…"
          rows={4}
          maxLength={LIMITS.paragraph + 1}
          className="wrap-anywhere"
        />
        <LimitNote value={section.text ?? ""} max={LIMITS.paragraph} label="Paragraph" />
      </div>
    );
  }
  if (section.type === "quote") {
    return (
      <div className="space-y-1.5">
        <Textarea
          value={section.text ?? ""}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="A memorable quote"
          rows={3}
          maxLength={LIMITS.quote + 1}
          className="wrap-anywhere font-display italic"
        />
        <LimitNote value={section.text ?? ""} max={LIMITS.quote} label="Quote" />
      </div>
    );
  }
  if (section.type === "image") {
    return (
      <div className="space-y-2">
        {section.imageData ? (
          <div className="relative overflow-hidden rounded-md border">
            <img
              src={section.imageData}
              alt={section.imageAlt ?? ""}
              className="h-auto max-w-full object-contain"
            />
            <Button
              type="button"
              size="icon"
              variant="destructive"
              className="absolute right-2 top-2"
              onClick={() => onUpdate({ imageData: undefined })}
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="grid w-full place-items-center rounded-md border border-dashed bg-muted/40 py-10 text-sm text-muted-foreground hover:text-foreground"
          >
            Click to upload image (JPG, PNG, WEBP · 2MB max)
          </button>
        )}
        <Input
          value={section.imageAlt ?? ""}
          onChange={(e) => onUpdate({ imageAlt: e.target.value })}
          placeholder="Alt text for accessibility"
        />
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED.join(",")}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (!ACCEPTED.includes(file.type)) return toast.error("Unsupported image type");
            if (file.size > MAX_BYTES) return toast.error("Image larger than 2MB");
            const reader = new FileReader();
            reader.onload = () => onUpdate({ imageData: reader.result as string });
            reader.readAsDataURL(file);
            e.target.value = "";
          }}
        />
      </div>
    );
  }
  if (section.type === "checklist") {
    const items = section.items ?? [];
    return (
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex min-w-0 items-start gap-2">
            <Checkbox
              checked={item.checked}
              className="mt-2 shrink-0"
              onCheckedChange={(v) =>
                onUpdate({
                  items: items.map((x) => (x.id === item.id ? { ...x, checked: Boolean(v) } : x)),
                })
              }
            />
            <div className="min-w-0 flex-1 space-y-1">
              <Input
                value={item.text}
                onChange={(e) =>
                  onUpdate({
                    items: items.map((x) =>
                      x.id === item.id ? { ...x, text: e.target.value } : x,
                    ),
                  })
                }
                placeholder="Checklist item"
                maxLength={LIMITS.checklistItem + 1}
                className="wrap-anywhere"
              />
              <LimitNote value={item.text} max={LIMITS.checklistItem} label="Checklist item" />
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-muted-foreground"
              onClick={() => onUpdate({ items: items.filter((x) => x.id !== item.id) })}
              aria-label="Remove item"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => onUpdate({ items: [...items, { id: uid(), text: "", checked: false }] })}
          className="gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" /> Add item
        </Button>
      </div>
    );
  }
  return null;
}

function LimitNote({ value, max, label }: { value: string; max: number; label: string }) {
  const over = value.length > max;
  return (
    <p
      className={cn(
        "text-right text-[11px] tabular-nums",
        over ? "text-destructive" : "text-muted-foreground",
      )}
    >
      {over ? `${label} is too long. ` : ""}
      {value.length} / {max}
    </p>
  );
}
