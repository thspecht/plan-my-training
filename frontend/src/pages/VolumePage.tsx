import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getRoutines, getRoutineVolume, getWeeklyVolume } from "@/api/generated";
import type { RoutineDto, MuscleGroupVolumeDto } from "@/api/model";
import { Button } from "@/components/ui/button";

const MUSCLE_GROUP_COLORS: Record<string, string> = {
  CHEST: "bg-rose-500",
  BACK: "bg-sky-500",
  LATS: "bg-sky-400",
  QUADS: "bg-emerald-500",
  HAMSTRINGS: "bg-emerald-400",
  GLUTES: "bg-teal-500",
  CALVES: "bg-teal-400",
  FRONT_DELT: "bg-violet-500",
  SIDE_DELT: "bg-violet-400",
  REAR_DELT: "bg-violet-300",
  BICEPS: "bg-amber-500",
  TRICEPS: "bg-amber-400",
  FOREARMS: "bg-orange-400",
  TRAPS: "bg-indigo-400",
  ABS: "bg-pink-400",
};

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

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="h-80 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Volume Dashboard</h1>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Select Routines</h2>
        <div className="rounded-xl border bg-card p-5">
          {routines.length === 0 ? (
            <p className="text-sm text-muted-foreground">No routines created yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {routines.map((routine) => {
                const isSelected = selectedRoutineIds.includes(routine.id ?? "");
                return (
                  <Button
                    key={routine.id}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleRoutine(routine.id ?? "")}
                    className={isSelected ? "" : "border-dashed"}
                  >
                    {routine.name}
                  </Button>
                );
              })}
            </div>
          )}
          {selectedRoutineIds.length > 1 && (
            <p className="text-xs text-muted-foreground mt-3">
              Showing combined weekly volume for {selectedRoutineIds.length} routines
            </p>
          )}
        </div>
      </section>

      {calculatingVolume && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      )}

      {!calculatingVolume && volumes.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Volume per Muscle Group</h2>
          <div className="rounded-xl border bg-card p-5 space-y-4">
            {volumes.map((vol) => {
              const barColor = MUSCLE_GROUP_COLORS[vol.muscleGroup ?? ""] ?? "bg-primary";
              return (
                <div key={vol.muscleGroup} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{formatMuscleGroup(vol.muscleGroup ?? "")}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {(vol.volume ?? 0).toFixed(1)} sets
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
                      style={{ width: `${((vol.volume ?? 0) / maxVolume) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!calculatingVolume && selectedRoutineIds.length > 0 && volumes.length === 0 && (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">Selected routines have no exercises yet.</p>
        </div>
      )}

      {!calculatingVolume && selectedRoutineIds.length === 0 && (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">Select one or more routines above to see volume breakdown.</p>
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
