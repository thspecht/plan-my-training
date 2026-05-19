import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getRoutines, getRoutineVolume, getWeeklyVolume } from "@/api/generated";
import type { RoutineDto, MuscleGroupVolumeDto } from "@/api/model";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function VolumePage() {
  const [searchParams] = useSearchParams();
  const routineIdFromUrl = searchParams.get("routineId");

  const [routines, setRoutines] = useState<RoutineDto[]>([]);
  const [selectedRoutineIds, setSelectedRoutineIds] = useState<string[]>([]);
  const [volumes, setVolumes] = useState<MuscleGroupVolumeDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [calculatingVolume, setCalculatingVolume] = useState(false);

  useEffect(() => {
    getRoutines()
      .then((res) => {
        setRoutines(res.data);
        if (routineIdFromUrl) {
          setSelectedRoutineIds([routineIdFromUrl]);
        }
      })
      .finally(() => setLoading(false));
  }, [routineIdFromUrl]);

  useEffect(() => {
    if (selectedRoutineIds.length === 0) {
      setVolumes([]);
      return;
    }
    setCalculatingVolume(true);
    const promise =
      selectedRoutineIds.length === 1
        ? getRoutineVolume(selectedRoutineIds[0])
        : getWeeklyVolume({ routineIds: selectedRoutineIds });

    promise
      .then((res) => setVolumes(res.data))
      .finally(() => setCalculatingVolume(false));
  }, [selectedRoutineIds]);

  function toggleRoutine(id: string) {
    setSelectedRoutineIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  }

  const maxVolume = Math.max(...volumes.map((v) => v.volume ?? 0), 1);

  if (loading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Volume Dashboard</h1>

      <Card>
        <CardHeader>
          <CardTitle>Select Routines</CardTitle>
        </CardHeader>
        <CardContent>
          {routines.length === 0 && (
            <p className="text-muted-foreground text-sm">No routines created yet.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {routines.map((routine) => (
              <Button
                key={routine.id}
                variant={selectedRoutineIds.includes(routine.id ?? "") ? "default" : "outline"}
                size="sm"
                onClick={() => toggleRoutine(routine.id ?? "")}
              >
                {routine.name}
              </Button>
            ))}
          </div>
          {selectedRoutineIds.length > 1 && (
            <p className="text-muted-foreground text-xs mt-2">
              Showing combined weekly volume for {selectedRoutineIds.length} routines
            </p>
          )}
        </CardContent>
      </Card>

      {calculatingVolume && <p className="text-muted-foreground">Calculating...</p>}

      {!calculatingVolume && volumes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Volume per Muscle Group</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {volumes.map((vol) => (
              <div key={vol.muscleGroup} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{formatMuscleGroup(vol.muscleGroup ?? "")}</span>
                  <span className="text-muted-foreground">
                    {(vol.volume ?? 0).toFixed(1)} effective sets
                  </span>
                </div>
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${((vol.volume ?? 0) / maxVolume) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {!calculatingVolume && selectedRoutineIds.length > 0 && volumes.length === 0 && (
        <p className="text-muted-foreground text-center py-4">
          Selected routines have no exercises yet.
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
