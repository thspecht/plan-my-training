import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getExercises } from "@/api/generated";
import type { ExerciseDto } from "@/api/model";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const EFFECTIVENESS_COLORS: Record<string, string> = {
  FULL: "bg-green-100 text-green-800",
  HIGH: "bg-blue-100 text-blue-800",
  MEDIUM: "bg-yellow-100 text-yellow-800",
  LOW: "bg-orange-100 text-orange-800",
  ZERO: "bg-gray-100 text-gray-800",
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

  if (loading) return <p className="text-muted-foreground">Loading exercises...</p>;
  if (error) return <p className="text-destructive">Error: {error}</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Exercises</h1>
        <Link to="/exercises/new">
          <Button>New Exercise</Button>
        </Link>
      </div>

      <Input
        placeholder="Search exercises..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((exercise) => (
          <Link key={exercise.id} to={`/exercises/${exercise.id}`}>
            <Card className="hover:border-foreground/20 transition-colors cursor-pointer h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{exercise.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {exercise.muscleGroups?.map((mg) => (
                    <Badge
                      key={mg.muscleGroup}
                      variant="secondary"
                      className={EFFECTIVENESS_COLORS[mg.effectiveness ?? "ZERO"]}
                    >
                      {formatMuscleGroup(mg.muscleGroup ?? "")}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-muted-foreground text-center py-8">
          No exercises found matching "{search}"
        </p>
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
