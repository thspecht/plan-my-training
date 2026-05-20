import { Link, Outlet, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Dumbbell, ListChecks, FolderOpen, BarChart3, CalendarDays, LayoutTemplate, TrendingUp, Scale, Printer } from "lucide-react";

const navItems = [
  { path: "/", label: "Exercises", icon: Dumbbell },
  { path: "/routines", label: "Routines", icon: ListChecks },
  { path: "/programs", label: "Programs", icon: FolderOpen },
  { path: "/schedule", label: "Schedule", icon: CalendarDays },
  { path: "/volume", label: "Volume", icon: BarChart3 },
  { path: "/mesocycle", label: "Mesocycle", icon: TrendingUp },
  { path: "/balance", label: "Balance", icon: Scale },
  { path: "/export", label: "Export", icon: Printer },
  { path: "/templates", label: "Templates", icon: LayoutTemplate },
];

export function Layout() {
  const location = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="flex w-[220px] flex-col border-r bg-sidebar">
        {/* Traffic light safe zone — macOS hiddenInset title bar */}
        <div className="h-[52px] draggable" />

        {/* Navigation */}
        <nav className="flex flex-col gap-1 px-3">
          {navItems.map((item) => {
            const isActive =
              item.path === "/"
                ? location.pathname === "/" || location.pathname.startsWith("/exercises")
                : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                    : "text-sidebar-foreground/60 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                )}
              >
                <item.icon className={cn("h-4 w-4 shrink-0", isActive && "text-primary")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom spacer / branding */}
        <div className="mt-auto border-t px-4 py-4">
          <p className="text-xs font-medium text-sidebar-foreground/50">
            Plan My Training
          </p>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Drag region at top of main content */}
        <div className="h-[52px] shrink-0 draggable" />

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto px-10 pb-10">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
