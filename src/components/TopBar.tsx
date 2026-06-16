import { Link, useNavigate } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "./ThemeToggle";
import { ProfileMenu } from "./ProfileMenu";
import { useState } from "react";

export function TopBar() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 h-5" />

      <form
        className="relative hidden flex-1 max-w-md sm:block"
        onSubmit={(e) => {
          e.preventDefault();
          navigate({ to: "/posts", search: { q } as never });
        }}
      >
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search posts, tags, authors…"
          className="h-9 pl-8"
          aria-label="Search posts"
        />
      </form>

      <div className="ml-auto flex items-center gap-1">
        <Button asChild size="sm" className="hidden gap-1.5 sm:inline-flex">
          <Link to="/posts/new">
            <Plus className="h-4 w-4" />
            New Post
          </Link>
        </Button>
        <Button asChild size="icon" variant="ghost" className="sm:hidden" aria-label="New post">
          <Link to="/posts/new">
            <Plus className="h-4 w-4" />
          </Link>
        </Button>
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}
