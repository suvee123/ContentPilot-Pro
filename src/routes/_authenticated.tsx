import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopBar } from "@/components/TopBar";
import { storage } from "@/lib/storage";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated")({
  component: AppLayout,
});

function AppLayout() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const [defaultOpen, setDefaultOpen] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setDefaultOpen(storage.getSidebar());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (ready && !user) {
      navigate({ to: "/login", search: { redirect: pathname } as never, replace: true });
    }
  }, [ready, user, navigate, pathname]);

  if (!ready || !hydrated || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
        Loading workspace…
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={defaultOpen} onOpenChange={(v) => storage.setSidebar(v)}>
      <AppSidebar />
      <SidebarInset className="min-w-0 overflow-x-hidden bg-background">
        <TopBar />
        <main className="min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
