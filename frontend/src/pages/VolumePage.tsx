import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getRoutines, getPrograms, getRoutineVolume, getWeeklyVolume, getProgramVolume, getVolumeLandmarks } from "@/api/generated";
import type { RoutineDto, ProgramDto, MuscleGroupVolumeDto, VolumeLandmarkDto } from "@/api/model";
import { Button } from "@/components/ui/button";

// TODO: Check if needed. If not, delete it.
// const MUSCLE_GROUP_COLORS: Record<string, string> = {
// CHEST: "bg-rose-500",
// BACK: "bg-sky-500",
// LATS: "bg-sky-400",
// QUADS: "bg-emerald-500",
// HAMSTRINGS: "bg-emerald-400",
// GLUTES: "bg-teal-500",
// CALVES: "bg-teal-400",
// FRONT_DELT: "bg-violet-500",
// SIDE_DELT: "bg-violet-400",
// REAR_DELT: "bg-violet-300",
// BICEPS: "bg-amber-500",
// TRICEPS: "bg-amber-400",
// FOREARMS: "bg-orange-400",
// TRAPS: "bg-indigo-400",
// ABS: "bg-pink-400",
//

function getVolumeZone(volume: number, landmark: VolumeLandmarkDto | undefined): "below" | "optimal" | "high" | "excessive" {
  if (!landmark) return "optimal";
  const mev = landmark.mev ?? 0;
  const mav = landmark.mav ?? 0;
  const mrv = landmark.mrv ?? 0;
  if (volume < mev) return "below";
  if (volume <= mav) return "optimal";
  if (volume <= mrv) return "high";
  return "excessive";
}

const ZONE_STYLES: Record<string, { bar: string; label: string; text: string }> = {
  below: { bar: "bg-amber-500", label: "Below MEV", text: "text-amber-400" },
  optimal: { bar: "bg-emerald-500", label: "Optimal", text: "text-emerald-400" },
  high: { bar: "bg-yellow-500", label: "Above MAV", text: "text-yellow-400" },
  excessive: { bar: "bg-red-500", label: "Above MRV", text: "text-red-400" },
};

export function VolumePage() {
  const [searchParams] = useSearchParams();
  const routineIdFromUrl = searchParams.get("routineId");

  const [routines, setRoutines] = useState<RoutineDto[]>([]);
  const [programs, setPrograms] = useState<ProgramDto[]>([]);
  const [landmarks, setLandmarks] = useState<VolumeLandmarkDto[]>([]);
  const [selectedRoutineIds, setSelectedRoutineIds] = useState<string[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [volumes, setVolumes] = useState<MuscleGroupVolumeDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [calculatingVolume, setCalculatingVolume] = useState(false);

  useEffect(() => {
    Promise.all([getRoutines(), getPrograms(), getVolumeLandmarks()])
      .then(([routinesRes, programsRes, landmarksRes]) => {
        setRoutines(routinesRes.data);
        setPrograms(programsRes.data);
        setLandmarks(landmarksRes.data);
        if (routineIdFromUrl) {
          setSelectedRoutineIds([routineIdFromUrl]);
        }
      })
      .finally(() => setLoading(false));
  }, [routineIdFromUrl]);

  useEffect(() => {
    if (selectedProgramId) {
      setCalculatingVolume(true);
      getProgramVolume(selectedProgramId)
        .then((res) => setVolumes(res.data))
        .finally(() => setCalculatingVolume(false));
      return;
    }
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
  }, [selectedRoutineIds, selectedProgramId]);

  function toggleRoutine(id: string) {
    setSelectedProgramId(null);
    setSelectedRoutineIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  }

  function selectProgram(id: string) {
    if (selectedProgramId === id) {
      setSelectedProgramId(null);
    } else {
      setSelectedProgramId(id);
      setSelectedRoutineIds([]);
    }
  }

  function findLandmark(muscleGroup: string): VolumeLandmarkDto | undefined {
    return landmarks.find((l) => l.muscleGroup === muscleGroup);
  }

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
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Select Program</h2>
        <div className="rounded-xl border bg-card p-5">
          {programs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No programs created yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {programs.map((program) => {
                const isSelected = selectedProgramId === program.id;
                return (
                  <Button
                    key={program.id}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => selectProgram(program.id ?? "")}
                    className={isSelected ? "" : "border-dashed"}
                  >
                    {program.name}
                  </Button>
                );
              })}
            </div>
          )}
          {selectedProgramId && (
            <p className="text-xs text-muted-foreground mt-3">
              Showing aggregated volume for all routines in this program
            </p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Or Select Routines</h2>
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
          <div className="rounded-xl border bg-card p-5 space-y-5">
            {volumes.map((vol) => {
              const landmark = findLandmark(vol.muscleGroup ?? "");
              const zone = getVolumeZone(vol.volume ?? 0, landmark);
              const zoneStyle = ZONE_STYLES[zone];
              const mrv = landmark?.mrv ?? 25;
              const barPercent = Math.min(((vol.volume ?? 0) / mrv) * 100, 100);
              const mevPercent = landmark ? ((landmark.mev ?? 0) / mrv) * 100 : 0;
              const mavPercent = landmark ? ((landmark.mav ?? 0) / mrv) * 100 : 0;

              return (
                <div key={vol.muscleGroup} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{formatMuscleGroup(vol.muscleGroup ?? "")}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${zoneStyle.text}`}>{zoneStyle.label}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {(vol.volume ?? 0).toFixed(1)} sets
                      </span>
                    </div>
                  </div>
                  <div className="relative h-3 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${zoneStyle.bar}`}
                      style={{ width: `${barPercent}%` }}
                    />
                    {landmark && (
                      <>
                        <div
                          className="absolute top-0 h-full w-px bg-foreground/30"
                          style={{ left: `${mevPercent}%` }}
                        />
                        <div
                          className="absolute top-0 h-full w-px bg-foreground/30"
                          style={{ left: `${mavPercent}%` }}
                        />
                      </>
                    )}
                  </div>
                  {landmark && (
                    <div className="relative flex text-[10px] text-muted-foreground/60 h-3">
                      <span className="absolute" style={{ left: `${mevPercent}%`, transform: "translateX(-50%)" }}>MEV</span>
                      <span className="absolute" style={{ left: `${mavPercent}%`, transform: "translateX(-50%)" }}>MAV</span>
                      <span className="absolute right-0">MRV</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" />Below MEV</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />Optimal (MEV–MAV)</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-yellow-500" />Above MAV</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500" />Above MRV</span>
          </div>
        </section>
      )}

      {!calculatingVolume && (selectedRoutineIds.length > 0 || selectedProgramId) && volumes.length === 0 && (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">Selected {selectedProgramId ? "program has no routines with exercises" : "routines have no exercises"} yet.</p>
        </div>
      )}

      {!calculatingVolume && selectedRoutineIds.length === 0 && !selectedProgramId && (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">Select a program or one or more routines above to see volume breakdown.</p>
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
