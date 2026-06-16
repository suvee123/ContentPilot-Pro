import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText, FolderOpen, ImageIcon, Link2, Layers, ShieldCheck, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ContentPilot Pro — Blog Manager for Freelance Writers" },
      {
        name: "description",
        content:
          "Plan, draft, and organize your blog content in one place. ContentPilot Pro helps freelance writers manage blog drafts before publishing.",
      },
    ],
  }),
  component: Landing,
});

const features = [
  {
    icon: FolderOpen,
    title: "Draft & Published Management",
    desc: "Keep work-in-progress and shipped posts cleanly separated, with status toggles and filters.",
  },
  {
    icon: Layers,
    title: "Section-Based Blog Builder",
    desc: "Compose posts from headings, paragraphs, quotes, images, and checklists you can rearrange.",
  },
  {
    icon: ImageIcon,
    title: "Image Uploads",
    desc: "Drop in cover images with instant preview, alt text, and 2MB safety checks — all offline.",
  },
  {
    icon: Link2,
    title: "Reference Links",
    desc: "Attach validated source links to every post and surface them on the published reading view.",
  },
  {
    icon: ShieldCheck,
    title: "Local Browser Storage",
    desc: "Your work stays on this device. No accounts, no servers, no surprises.",
  },
  {
    icon: FileText,
    title: "Real-time Validation",
    desc: "Inline errors, character counters, and a publishing checklist keep every draft ship-ready.",
  },
];

function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground">
              <PenLine className="h-4 w-4" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-base font-semibold">ContentPilot Pro</span>
              <span className="text-[11px] text-muted-foreground">Blog Manager</span>
            </div>
          </Link>
          <nav className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            {user ? (
              <Button asChild size="sm" className="gap-1.5">
                <Link to="/dashboard">
                  Go to Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="sm" variant="ghost">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/register">Register</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden border-b">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
              For freelance writers and content creators
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Plan, draft, and organize your blog content in one place.
            </h1>
            <p className="mt-5 text-base text-muted-foreground sm:text-lg">
              ContentPilot Pro helps freelance writers manage blog drafts before publishing —
              with a focused editor, section-based content blocks, and everything stored privately
              in your browser.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {user ? (
                <Button asChild size="lg" className="gap-1.5">
                  <Link to="/dashboard">
                    Go to Dashboard <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg" className="gap-1.5">
                    <Link to="/register">
                      Get Started <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link to="/login">Login</Link>
                  </Button>
                </>
              )}
            </div>
            {/* <p className="mt-4 text-xs text-muted-foreground">
              Try the demo: <span className="font-medium text-foreground">demo@contentpilot.app</span> /{" "}
              <span className="font-medium text-foreground">demo12345</span>
            </p> */}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything a freelance writer needs to ship.
          </h2>
          <p className="mt-3 text-muted-foreground">
            A focused workspace built around the rhythm of drafting, editing, and publishing —
            without the bloat of a CMS.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} data-themed-card className="border-border/70">
              <CardContent className="space-y-3 p-6">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your writing desk, ready when you are.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Start with a demo account or create your own workspace. Your posts stay on this device.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {user ? (
              <Button asChild size="lg">
                <Link to="/dashboard">Open dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg">
                  <Link to="/register">Create your workspace</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/login">Sign in</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} ContentPilot Pro. Frontend-only demo.</p>
          <p>All data is stored locally in your browser.</p>
        </div>
      </footer>
    </div>
  );
}
