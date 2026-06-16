import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/lib/auth";
import { initials, isValidUrl } from "@/lib/format";
import { toast } from "sonner";
import { Trash2, Upload } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile · ContentPilot Pro" }] }),
  component: ProfilePage,
});

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024;

function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [website, setWebsite] = useState(user?.website ?? "");
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!user) return null;

  const onFile = (file?: File) => {
    if (!file) return;
    if (!ACCEPT.includes(file.type)) {
      toast.error("Avatar must be JPG, PNG or WEBP");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("Avatar must be 2MB or smaller");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(String(reader.result));
      toast.success("Avatar updated — remember to save");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Full name is required";
    if (website.trim() && !isValidUrl(website.trim()))
      next.website = "Website must start with http:// or https://";
    setErrors(next);
    if (Object.keys(next).length) return;
    updateProfile({
      fullName: fullName.trim(),
      bio: bio.trim(),
      website: website.trim(),
      avatar,
    });
    toast.success("Profile saved");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Account
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Your profile</h1>
        <p className="text-sm text-muted-foreground">
          Update your public writer details. Stored locally in your browser.
        </p>
      </header>

      <Card data-themed-card>
        <CardContent className="p-6 sm:p-8">
          <form className="space-y-6" onSubmit={handleSave}>
            <div className="flex flex-wrap items-center gap-5">
              <Avatar className="h-20 w-20">
                <AvatarImage src={avatar} alt={fullName} />
                <AvatarFallback className="text-lg">{initials(fullName || user.email)}</AvatarFallback>
              </Avatar>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept={ACCEPT.join(",")}
                    className="hidden"
                    onChange={(e) => onFile(e.target.files?.[0] ?? undefined)}
                  />
                  <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => fileRef.current?.click()}>
                    <Upload className="h-4 w-4" /> Upload avatar
                  </Button>
                  {avatar && (
                    <Button type="button" variant="ghost" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => setAvatar(undefined)}>
                      <Trash2 className="h-4 w-4" /> Remove
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">JPG, PNG or WEBP · 2MB max</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                {errors.fullName && <p className="text-xs text-destructive">{errors.fullName}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user.email} readOnly disabled />
                <p className="text-[11px] text-muted-foreground">Email cannot be changed in the demo.</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A short blurb readers see on your posts."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://your-site.com"
              />
              {errors.website && <p className="text-xs text-destructive">{errors.website}</p>}
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => navigate({ to: "/dashboard" })}>
                Cancel
              </Button>
              <Button type="submit">Save profile</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
