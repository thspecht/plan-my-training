import { useEffect, useState } from "react";
import { getExercises } from "@/api/generated";
import type { ExerciseDto } from "@/api/model";
import { Button } from "@/components/ui/button";

function App() {
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getExercises()
      .then((response) => setExercises(response.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Plan My Training
        </h1>

        {loading && <p className="text-muted-foreground">Loading exercises...</p>}

        {error && (
          <div className="rounded-md bg-destructive/10 p-4 text-destructive">
            <p className="font-medium">Failed to connect to backend</p>
            <p className="text-sm mt-1">{error}</p>
            <p className="text-sm mt-2 text-muted-foreground">
              Make sure the Spring Boot backend is running on port 8080.
            </p>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="text-muted-foreground mb-4">
              {exercises.length} exercises loaded from backend
            </p>
            <ul className="space-y-2">
              {exercises.map((exercise) => (
                <li
                  key={exercise.id}
                  className="flex items-center justify-between rounded-md border p-3"
                >
                  <span className="font-medium">{exercise.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {exercise.muscleGroups?.length ?? 0} muscle groups
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Button onClick={() => window.location.reload()}>Refresh</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
