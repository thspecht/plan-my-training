import { Dumbbell } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-background">
      <Dumbbell className="h-10 w-10 animate-pulse text-primary" />
      <p className="text-sm font-medium text-muted-foreground">Loading…</p>
    </div>
  );
}
