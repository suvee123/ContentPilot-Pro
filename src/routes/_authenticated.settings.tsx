import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import { useTheme } from "@/lib/theme";
import { usePosts } from "@/lib/posts";
import { toast } from "sonner";
import { Download, Trash2 } from "lucide-react";
import type { Theme } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings · ContentPilot Pro" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { posts, resetMyPosts } = usePosts();
  const [confirming, setConfirming] = useState(false);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(posts, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contentpilot-posts-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success("Export downloaded");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Workspace
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Tune your workspace appearance and manage local data.
        </p>
      </header>

      <Card data-themed-card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          <div>
            <h2 className="font-display text-lg font-semibold">Theme</h2>
            <p className="text-sm text-muted-foreground">Pick light, dark, or follow your system.</p>
          </div>
          <RadioGroup
            value={theme}
            onValueChange={(v) => {
              setTheme(v as Theme);
              toast.success(`Theme set to ${v}`);
            }}
            className="grid gap-2 sm:grid-cols-3"
          >
            {(["light", "dark", "system"] as Theme[]).map((t) => (
              <Label
                key={t}
                htmlFor={`theme-${t}`}
                className="flex cursor-pointer items-center gap-3 rounded-md border bg-background p-3 has-[[data-state=checked]]:border-foreground/40 has-[[data-state=checked]]:bg-muted/50"
              >
                <RadioGroupItem id={`theme-${t}`} value={t} />
                <span className="text-sm font-medium capitalize">{t}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      <Card data-themed-card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          <div>
            <h2 className="font-display text-lg font-semibold">Your data</h2>
            <p className="text-sm text-muted-foreground">
              This is a frontend-only demo. Your data is stored in this browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-1.5" onClick={exportData}>
              <Download className="h-4 w-4" /> Export posts as JSON
            </Button>
            <AlertDialog open={confirming} onOpenChange={setConfirming}>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" className="gap-1.5 text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4" /> Reset my posts
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset your posts?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This deletes all posts in your workspace. Your account and other settings remain.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => {
                      resetMyPosts();
                      toast.success("Posts reset");
                    }}
                  >
                    Reset
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
