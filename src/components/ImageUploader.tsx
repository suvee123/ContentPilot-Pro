import { useRef, useState } from "react";
import { Upload, X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

interface Props {
  value?: string;
  alt: string;
  onChange: (data: string | undefined) => void;
  onAltChange: (alt: string) => void;
  altError?: string;
  required?: boolean;
  imageError?: string;
}

export function ImageUploader({
  value,
  alt,
  onChange,
  onAltChange,
  altError,
  imageError,
  required,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const readFile = (file: File) => {
    if (!ACCEPTED.includes(file.type)) {
      toast.error("Unsupported image type. Use JPG, PNG or WEBP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Image is larger than 2MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange(reader.result as string);
      toast.success("Image uploaded");
    };
    reader.onerror = () => toast.error("Could not read that image");
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <Label>
        Cover image{" "}
        {required ? (
          <span className="text-destructive">*</span>
        ) : (
          <span className="text-xs font-normal text-muted-foreground">(optional for drafts)</span>
        )}
      </Label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) readFile(file);
        }}
        className={cn(
          "relative overflow-hidden rounded-lg border border-dashed bg-muted/40 transition-all",
          dragging && "border-primary bg-primary/5",
          imageError && "border-destructive bg-destructive/5",
        )}
      >
        {value ? (
          <div className="relative aspect-[16/9] w-full">
            <img src={value} alt={alt || ""} className="h-full w-full object-cover" />
            <div className="absolute right-2 top-2 flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => inputRef.current?.click()}
              >
                Replace
              </Button>
              <Button
                type="button"
                size="icon"
                variant="destructive"
                onClick={() => onChange(undefined)}
                aria-label="Remove image"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <div className="grid h-10 w-10 place-items-center rounded-full bg-background">
              <ImageIcon className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium">Click or drop an image</p>
            <p className="text-xs">JPG, PNG or WEBP · up to 2MB</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs">
              <Upload className="h-3.5 w-3.5" />
              Browse
            </div>
          </button>
        )}
        <Input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) readFile(file);
            e.target.value = "";
          }}
        />
      </div>
      {imageError && <p className="text-xs text-destructive">{imageError}</p>}

      <div className="space-y-1.5">
        <Label htmlFor="cover-alt">
          Image alt text {value && <span className="text-destructive">*</span>}
        </Label>
        <Input
          id="cover-alt"
          value={alt}
          onChange={(e) => onAltChange(e.target.value)}
          placeholder="Describe the image for accessibility"
          aria-invalid={Boolean(altError)}
          className={cn(altError && "border-destructive focus-visible:ring-destructive")}
        />
        {altError && <p className="text-xs text-destructive">{altError}</p>}
      </div>
    </div>
  );
}
