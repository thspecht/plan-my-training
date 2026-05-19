import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getExercises } from "@/api/generated";
import type { ExerciseDto } from "@/api/model";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";

const EFFECTIVENESS_COLORS: Record<string, string> = {
  FULL: "bg-emerald-100 text-emerald-700 border-emerald-200",
  HIGH: "bg-sky-100 text-sky-700 border-sky-200",
  MEDIUM: "bg-amber-100 text-amber-700 border-amber-200",
  LOW: "bg-orange-100 text-orange-700 border-orange-200",
  ZERO: "bg-gray-100 text-gray-500 border-gray-200",
};

export function ExercisesPage() {
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getExercises()
      .then((res) => setExercises(res.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = exercises.filter((e) =>
    e.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6">
        <p className="text-sm font-medium text-destructive">Failed to load exercises: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Exercises</h1>
        <Link to="/exercises/new">
          <Button size="sm" className="gap-1.5">
            <Plus className="h-4 w-4" />
            New Exercise
          </Button>
        </Link>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search exercises..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((exercise) => (
          <Link key={exercise.id} to={`/exercises/${exercise.id}`}>
            <div className="group rounded-xl border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-sm">
              <p className="font-medium text-card-foreground group-hover:text-primary transition-colors">
                {exercise.name}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {exercise.muscleGroups?.map((mg) => (
                  <Badge
                    key={mg.muscleGroup}
                    variant="secondary"
                    className={`text-[11px] border ${EFFECTIVENESS_COLORS[mg.effectiveness ?? "ZERO"]}`}
                  >
                    {formatMuscleGroup(mg.muscleGroup ?? "")}
                  </Badge>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">
            No exercises found matching &ldquo;{search}&rdquo;
          </p>
        </div>
      )}
    </div>
  );
}

function formatMuscleGroup(name: string): string {
  return name
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
