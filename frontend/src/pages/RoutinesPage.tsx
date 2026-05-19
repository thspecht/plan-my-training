import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getRoutines,
  createRoutine,
  deleteRoutine,
  addExerciseToRoutine,
  removeExerciseFromRoutine,
  getExercises,
} from "@/api/generated";
import type { RoutineDto, ExerciseDto } from "@/api/model";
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
import { Plus, Trash2, BarChart3, X } from "lucide-react";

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
  }

  async function handleRemoveExercise(routineId: string, exerciseId: string) {
    await removeExerciseFromRoutine(routineId, exerciseId);
    setRoutines(
      routines.map((r) =>
        r.id === routineId
          ? { ...r, exercises: r.exercises?.filter((e) => e.exerciseId !== exerciseId) }
          : r
      )
    );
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

      <div className="space-y-4">
        {routines.map((routine) => (
          <div key={routine.id} className="rounded-xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h3 className="font-semibold">{routine.name}</h3>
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
                  onOpenChange={(open) => setAddingTo(open ? routine.id ?? null : null)}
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
                        <Label>Exercise</Label>
                        <Select value={selectedExercise} onValueChange={(v) => v && setSelectedExercise(v)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select exercise" />
                          </SelectTrigger>
                          <SelectContent>
                            {exercises.map((ex) => (
                              <SelectItem key={ex.id} value={ex.id ?? ""}>
                                {ex.name}
                              </SelectItem>
                            ))}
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
                        onClick={() => handleRemoveExercise(routine.id ?? "", re.exerciseId ?? "")}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
