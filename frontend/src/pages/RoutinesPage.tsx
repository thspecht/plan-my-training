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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  if (loading) return <p className="text-muted-foreground">Loading routines...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Routines</h1>

      <div className="flex gap-3">
        <Input
          placeholder="New routine name..."
          value={newRoutineName}
          onChange={(e) => setNewRoutineName(e.target.value)}
          className="max-w-xs"
          onKeyDown={(e) => e.key === "Enter" && handleCreateRoutine()}
        />
        <Button onClick={handleCreateRoutine} disabled={!newRoutineName.trim()}>
          Create
        </Button>
      </div>

      {routines.length === 0 && (
        <p className="text-muted-foreground">No routines yet. Create one above.</p>
      )}

      <div className="space-y-4">
        {routines.map((routine) => (
          <Card key={routine.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{routine.name}</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/volume?routineId=${routine.id}`)}
                >
                  Volume
                </Button>
                <Dialog
                  open={addingTo === routine.id}
                  onOpenChange={(open) => setAddingTo(open ? routine.id ?? null : null)}
                >
                  <DialogTrigger render={<Button variant="outline" size="sm" />}>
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
                        Add
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteRoutine(routine.id ?? "")}
                >
                  Delete
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {(!routine.exercises || routine.exercises.length === 0) && (
                <p className="text-muted-foreground text-sm">No exercises added yet</p>
              )}
              {routine.exercises && routine.exercises.length > 0 && (
                <div className="space-y-2">
                  {routine.exercises.map((re) => (
                    <div
                      key={re.id}
                      className="flex items-center justify-between rounded-md border p-3"
                    >
                      <div>
                        <span className="font-medium">{re.exerciseName}</span>
                        <span className="text-muted-foreground ml-2 text-sm">
                          {re.sets} × {re.reps}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveExercise(routine.id ?? "", re.exerciseId ?? "")}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
