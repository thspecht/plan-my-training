import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getRoutines,
  createRoutine,
  deleteRoutine,
  updateRoutine,
  addExerciseToRoutine,
  removeExerciseFromRoutine,
  getExercises,
  getRoutineVolume,
  getWeeklyVolume,
} from "@/api/generated";
import type { RoutineDto, ExerciseDto, MuscleGroupVolumeDto } from "@/api/model";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, BarChart3, X, Pencil, Check, RotateCcw } from "lucide-react";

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

const MUSCLE_GROUP_TILE_COLORS: Record<string, { active: string; dot: string }> = {
  CHEST: { active: "bg-rose-500/15 text-rose-700 ring-rose-500/30", dot: "bg-rose-500" },
  BACK: { active: "bg-sky-500/15 text-sky-700 ring-sky-500/30", dot: "bg-sky-500" },
  LATS: { active: "bg-sky-400/15 text-sky-600 ring-sky-400/30", dot: "bg-sky-400" },
  QUADS: { active: "bg-emerald-500/15 text-emerald-700 ring-emerald-500/30", dot: "bg-emerald-500" },
  HAMSTRINGS: { active: "bg-emerald-400/15 text-emerald-600 ring-emerald-400/30", dot: "bg-emerald-400" },
  GLUTES: { active: "bg-teal-500/15 text-teal-700 ring-teal-500/30", dot: "bg-teal-500" },
  CALVES: { active: "bg-teal-400/15 text-teal-600 ring-teal-400/30", dot: "bg-teal-400" },
  FRONT_DELT: { active: "bg-violet-500/15 text-violet-700 ring-violet-500/30", dot: "bg-violet-500" },
  SIDE_DELT: { active: "bg-violet-400/15 text-violet-600 ring-violet-400/30", dot: "bg-violet-400" },
  REAR_DELT: { active: "bg-violet-300/15 text-violet-500 ring-violet-300/30", dot: "bg-violet-300" },
  BICEPS: { active: "bg-amber-500/15 text-amber-700 ring-amber-500/30", dot: "bg-amber-500" },
  TRICEPS: { active: "bg-amber-400/15 text-amber-600 ring-amber-400/30", dot: "bg-amber-400" },
  FOREARMS: { active: "bg-orange-400/15 text-orange-600 ring-orange-400/30", dot: "bg-orange-400" },
  TRAPS: { active: "bg-indigo-400/15 text-indigo-600 ring-indigo-400/30", dot: "bg-indigo-400" },
  ABS: { active: "bg-pink-400/15 text-pink-600 ring-pink-400/30", dot: "bg-pink-400" },
};

const ALL_MUSCLE_GROUPS = Object.keys(MUSCLE_GROUP_COLORS);

function formatMuscleGroup(name: string): string {
  return name
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function VolumeIndicator({ routineId, exerciseCount, version }: { routineId: string; exerciseCount: number; version: number }) {
  const [volumes, setVolumes] = useState<MuscleGroupVolumeDto[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (exerciseCount === 0) return;
    getRoutineVolume(routineId)
      .then((res) => setVolumes(res.data))
      .finally(() => setLoaded(true));
  }, [routineId, exerciseCount, version]);

  if (exerciseCount === 0 || (!loaded && volumes.length === 0)) return null;
  if (volumes.length === 0) return null;

  const maxVolume = Math.max(...volumes.map((v) => v.volume ?? 0), 1);
  const totalVolume = volumes.reduce((sum, v) => sum + (v.volume ?? 0), 0);
  if (totalVolume === 0) return null;

  const sorted = [...volumes].sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0));

  return (
    <div className="border-t px-5 py-4 space-y-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-muted-foreground">Muscle Volume</span>
        <span className="text-xs tabular-nums text-muted-foreground">{totalVolume.toFixed(1)} total sets</span>
      </div>

      <div className="space-y-1.5">
        {sorted.map((vol) => {
          const pct = ((vol.volume ?? 0) / maxVolume) * 100;
          const color = MUSCLE_GROUP_COLORS[vol.muscleGroup ?? ""] ?? "bg-gray-400";
          return (
            <div key={vol.muscleGroup} className="flex items-center gap-2">
              <span className="w-[90px] shrink-0 text-[11px] text-muted-foreground truncate">
                {formatMuscleGroup(vol.muscleGroup ?? "")}
              </span>
              <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full ${color} transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-[40px] shrink-0 text-right text-[11px] tabular-nums font-medium text-foreground/70">
                {(vol.volume ?? 0).toFixed(1)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TotalVolumeOverview({ routines, version }: { routines: RoutineDto[]; version: number }) {
  const [volumes, setVolumes] = useState<MuscleGroupVolumeDto[]>([]);
  const [loaded, setLoaded] = useState(false);

  const routineIds = routines.map((r) => r.id ?? "").filter(Boolean);
  const hasExercises = routines.some((r) => (r.exercises?.length ?? 0) > 0);

  useEffect(() => {
    if (routineIds.length === 0 || !hasExercises) {
      setVolumes([]);
      setLoaded(true);
      return;
    }
    getWeeklyVolume({ routineIds })
      .then((res) => setVolumes(res.data))
      .finally(() => setLoaded(true));
  }, [routineIds.join(","), hasExercises, version]);

  if (!loaded || volumes.length === 0) return null;

  const maxVolume = Math.max(...volumes.map((v) => v.volume ?? 0), 1);
  const totalVolume = volumes.reduce((sum, v) => sum + (v.volume ?? 0), 0);
  if (totalVolume === 0) return null;

  const sorted = [...volumes].sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0));

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Weekly Total</h3>
        <span className="text-xs tabular-nums text-muted-foreground">{totalVolume.toFixed(1)} sets</span>
      </div>
      <div className="space-y-1">
        {sorted.map((vol) => {
          const pct = ((vol.volume ?? 0) / maxVolume) * 100;
          const color = MUSCLE_GROUP_COLORS[vol.muscleGroup ?? ""] ?? "bg-gray-400";
          return (
            <div key={vol.muscleGroup} className="flex items-center gap-1.5">
              <span className="w-[72px] shrink-0 text-[10px] text-muted-foreground truncate">
                {formatMuscleGroup(vol.muscleGroup ?? "")}
              </span>
              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full ${color} transition-all duration-500 ease-out`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-[32px] shrink-0 text-right text-[10px] tabular-nums text-muted-foreground">
                {(vol.volume ?? 0).toFixed(1)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RoutinesPage() {
  const navigate = useNavigate();
  const [routines, setRoutines] = useState<RoutineDto[]>([]);
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [newRoutineName, setNewRoutineName] = useState("");
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [selectedExercise, setSelectedExercise] = useState("");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [volumeVersion, setVolumeVersion] = useState(0);
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [editingRoutineName, setEditingRoutineName] = useState("");
  const [filterMuscleGroups, setFilterMuscleGroups] = useState<Set<string>>(new Set(ALL_MUSCLE_GROUPS));

  async function handleRenameRoutine(routineId: string) {
    const trimmed = editingRoutineName.trim();
    if (!trimmed) {
      setEditingRoutineId(null);
      return;
    }
    const current = routines.find((r) => r.id === routineId);
    if (current?.name === trimmed) {
      setEditingRoutineId(null);
      return;
    }
    const res = await updateRoutine(routineId, { name: trimmed });
    setRoutines(routines.map((r) => (r.id === routineId ? { ...r, name: res.data.name } : r)));
    setEditingRoutineId(null);
  }

  useEffect(() => {
    Promise.all([getRoutines(), getExercises()])
      .then(([routinesRes, exercisesRes]) => {
        setRoutines(routinesRes.data);
        setExercises(exercisesRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleCreateRoutine() {
    if (!newRoutineName.trim()) return;
    const res = await createRoutine({ name: newRoutineName });
    setRoutines([...routines, res.data]);
    setNewRoutineName("");
  }

  async function handleDeleteRoutine(id: string) {
    await deleteRoutine(id);
    setRoutines(routines.filter((r) => r.id !== id));
    setVolumeVersion((v) => v + 1);
  }

  async function handleAddExercise(routineId: string) {
    if (!selectedExercise || !sets || !reps) return;
    const res = await addExerciseToRoutine(routineId, {
      exerciseId: selectedExercise,
      sets: parseInt(sets),
      reps: parseInt(reps),
    });
    setRoutines(routines.map((r) => (r.id === routineId ? res.data : r)));
    setAddingTo(null);
    setSelectedExercise("");
    setSets("3");
    setReps("10");
    setVolumeVersion((v) => v + 1);
  }

  async function handleRemoveExercise(routineId: string, routineExerciseId: string) {
    await removeExerciseFromRoutine(routineId, routineExerciseId);
    setRoutines(
      routines.map((r) =>
        r.id === routineId
          ? { ...r, exercises: r.exercises?.filter((e) => e.id !== routineExerciseId) }
          : r
      )
    );
    setVolumeVersion((v) => v + 1);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Routines</h1>

      <div className="flex gap-3">
        <Input
          placeholder="New routine name..."
          value={newRoutineName}
          onChange={(e) => setNewRoutineName(e.target.value)}
          className="max-w-xs"
          onKeyDown={(e) => e.key === "Enter" && handleCreateRoutine()}
        />
        <Button onClick={handleCreateRoutine} disabled={!newRoutineName.trim()} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Create
        </Button>
      </div>

      {routines.length === 0 && (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">No routines yet. Create your first one above.</p>
        </div>
      )}

      {routines.length > 0 && (
        <div className="flex gap-8 items-start">
          <div className="flex-1 min-w-0 space-y-4">
        {routines.map((routine) => (
          <div key={routine.id} className="rounded-xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between border-b px-5 py-4">
              {editingRoutineId === routine.id ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={editingRoutineName}
                    onChange={(e) => setEditingRoutineName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleRenameRoutine(routine.id ?? "");
                      if (e.key === "Escape") setEditingRoutineId(null);
                    }}
                    onBlur={() => handleRenameRoutine(routine.id ?? "")}
                    autoFocus
                    className="h-8 max-w-[200px] text-sm font-semibold"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                    onClick={() => handleRenameRoutine(routine.id ?? "")}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 group">
                  <h3 className="font-semibold">{routine.name}</h3>
                  <button
                    className="rounded-md p-1 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground transition-all"
                    onClick={() => {
                      setEditingRoutineId(routine.id ?? null);
                      setEditingRoutineName(routine.name ?? "");
                    }}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-muted-foreground"
                  onClick={() => navigate(`/volume?routineId=${routine.id}`)}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Volume
                </Button>
                <Dialog
                  open={addingTo === routine.id}
                  onOpenChange={(open) => {
                    setAddingTo(open ? routine.id ?? null : null);
                    if (open) setFilterMuscleGroups(new Set(ALL_MUSCLE_GROUPS));
                  }}
                >
                  <DialogTrigger render={<Button variant="outline" size="sm" className="gap-1.5" />}>
                    <Plus className="h-3.5 w-3.5" />
                    Add Exercise
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Exercise to {routine.name}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Filter by Muscle Group</Label>
                          {filterMuscleGroups.size < ALL_MUSCLE_GROUPS.length && (
                            <button
                              onClick={() => setFilterMuscleGroups(new Set(ALL_MUSCLE_GROUPS))}
                              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Reset
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {ALL_MUSCLE_GROUPS.map((mg) => {
                            const isAllSelected = filterMuscleGroups.size === ALL_MUSCLE_GROUPS.length;
                            const isActive = filterMuscleGroups.has(mg);
                            const tileColor = MUSCLE_GROUP_TILE_COLORS[mg];
                            return (
                              <button
                                key={mg}
                                onClick={() => {
                                  if (isAllSelected) {
                                    setFilterMuscleGroups(new Set([mg]));
                                  } else if (isActive && filterMuscleGroups.size === 1) {
                                    setFilterMuscleGroups(new Set(ALL_MUSCLE_GROUPS));
                                  } else if (isActive) {
                                    const next = new Set(filterMuscleGroups);
                                    next.delete(mg);
                                    setFilterMuscleGroups(next);
                                  } else {
                                    setFilterMuscleGroups(new Set([...filterMuscleGroups, mg]));
                                  }
                                  setSelectedExercise("");
                                }}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ring-1 ring-inset transition-all ${
                                  isActive && !isAllSelected
                                    ? tileColor.active
                                    : "bg-muted/50 text-muted-foreground ring-transparent hover:bg-muted"
                                }`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${tileColor.dot}`} />
                                {formatMuscleGroup(mg)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Exercise</Label>
                        <Select value={selectedExercise} onValueChange={(v) => v && setSelectedExercise(v)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select exercise">
                              {selectedExercise
                                ? exercises.find((ex) => ex.id === selectedExercise)?.name
                                : undefined}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {exercises
                              .filter((ex) => {
                                if (filterMuscleGroups.size === ALL_MUSCLE_GROUPS.length) return true;
                                return ex.muscleGroups?.some((mg) =>
                                  filterMuscleGroups.has(mg.muscleGroup ?? "")
                                );
                              })
                              .map((ex) => {
                              const alreadyAdded = routine.exercises?.some((re) => re.exerciseId === ex.id) ?? false;
                              return (
                                <SelectItem key={ex.id} value={ex.id ?? ""} disabled={alreadyAdded}>
                                  {ex.name}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Sets</Label>
                          <Input
                            type="number"
                            min="1"
                            value={sets}
                            onChange={(e) => setSets(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Reps</Label>
                          <Input
                            type="number"
                            min="1"
                            value={reps}
                            onChange={(e) => setReps(e.target.value)}
                          />
                        </div>
                      </div>
                      <Button
                        onClick={() => handleAddExercise(routine.id ?? "")}
                        disabled={!selectedExercise}
                        className="w-full"
                      >
                        Add to Routine
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDeleteRoutine(routine.id ?? "")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="px-5 py-3">
              {(!routine.exercises || routine.exercises.length === 0) ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No exercises added yet
                </p>
              ) : (
                <div className="divide-y">
                  {routine.exercises.map((re) => (
                    <div
                      key={re.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-sm">{re.exerciseName}</span>
                        <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                          {re.sets} &times; {re.reps}
                        </span>
                      </div>
                      <button
                        className="rounded-md p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        onClick={() => handleRemoveExercise(routine.id ?? "", re.id ?? "")}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <VolumeIndicator
              routineId={routine.id ?? ""}
              exerciseCount={routine.exercises?.length ?? 0}
              version={volumeVersion}
            />
          </div>
        ))}
          </div>

          <aside className="sticky top-0 w-[200px] shrink-0 pt-1">
            <TotalVolumeOverview routines={routines} version={volumeVersion} />
          </aside>
        </div>
      )}
    </div>
  );
}
