import { useEffect, useState } from "react";
import {
  getPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
  addRoutineToProgram,
  removeRoutineFromProgram,
  getRoutines,
  getProgramVolume,
} from "@/api/generated";
import type { ProgramDto, RoutineDto, MuscleGroupVolumeDto } from "@/api/model";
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
import { Plus, Trash2, X, Pencil, Check, ListChecks, Calendar } from "lucide-react";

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

function formatMuscleGroup(name: string): string {
  return name
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function ProgramVolumeIndicator({ programId, version }: { programId: string; version: number }) {
  const [volumes, setVolumes] = useState<MuscleGroupVolumeDto[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getProgramVolume(programId)
      .then((res) => setVolumes(res.data))
      .finally(() => setLoaded(true));
  }, [programId, version]);

  if (!loaded || volumes.length === 0) return null;

  const maxVolume = Math.max(...volumes.map((v) => v.volume ?? 0), 1);
  const totalVolume = volumes.reduce((sum, v) => sum + (v.volume ?? 0), 0);
  if (totalVolume === 0) return null;

  const sorted = [...volumes].sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0));

  return (
    <div className="border-t px-5 py-4 space-y-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-muted-foreground">Weekly Volume</span>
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

export function ProgramsPage() {
  const [programs, setPrograms] = useState<ProgramDto[]>([]);
  const [allRoutines, setAllRoutines] = useState<RoutineDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [newProgramName, setNewProgramName] = useState("");
  const [newProgramDays, setNewProgramDays] = useState("3");
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [selectedRoutine, setSelectedRoutine] = useState("");
  const [volumeVersion, setVolumeVersion] = useState(0);
  const [editingProgramId, setEditingProgramId] = useState<string | null>(null);
  const [editingProgramName, setEditingProgramName] = useState("");
  const [committedDays, setCommittedDays] = useState<Record<string, number>>({});

  useEffect(() => {
    Promise.all([getPrograms(), getRoutines()])
      .then(([programsRes, routinesRes]) => {
        setPrograms(programsRes.data);
        setAllRoutines(routinesRes.data);
        const days: Record<string, number> = {};
        programsRes.data.forEach((p) => { days[p.id ?? ""] = p.trainingDaysPerWeek ?? 3; });
        setCommittedDays(days);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleCreateProgram() {
    if (!newProgramName.trim()) return;
    const res = await createProgram({ name: newProgramName, trainingDaysPerWeek: parseInt(newProgramDays) || 3 });
    setPrograms([...programs, res.data]);
    setCommittedDays({ ...committedDays, [res.data.id ?? ""]: res.data.trainingDaysPerWeek ?? 3 });
    setNewProgramName("");
    setNewProgramDays("3");
  }

  async function handleRenameProgram(programId: string) {
    const trimmed = editingProgramName.trim();
    if (!trimmed) {
      setEditingProgramId(null);
      return;
    }
    const current = programs.find((p) => p.id === programId);
    if (current?.name === trimmed) {
      setEditingProgramId(null);
      return;
    }
    const res = await updateProgram(programId, { name: trimmed, trainingDaysPerWeek: current?.trainingDaysPerWeek ?? 3 });
    setPrograms(programs.map((p) => (p.id === programId ? { ...p, name: res.data.name } : p)));
    setEditingProgramId(null);
  }

  async function handleUpdateTrainingDays(programId: string, days: number) {
    const current = programs.find((p) => p.id === programId);
    if (!current || days < 1) return;
    const res = await updateProgram(programId, { name: current.name ?? "", trainingDaysPerWeek: days });
    setPrograms(programs.map((p) => (p.id === programId ? { ...p, trainingDaysPerWeek: res.data.trainingDaysPerWeek } : p)));
    setCommittedDays({ ...committedDays, [programId]: res.data.trainingDaysPerWeek ?? days });
    setVolumeVersion((v) => v + 1);
  }

  async function handleDeleteProgram(id: string) {
    await deleteProgram(id);
    setPrograms(programs.filter((p) => p.id !== id));
  }

  async function handleAddRoutine(programId: string) {
    if (!selectedRoutine) return;
    const res = await addRoutineToProgram(programId, selectedRoutine);
    setPrograms(programs.map((p) => (p.id === programId ? res.data : p)));
    setAddingTo(null);
    setSelectedRoutine("");
    setVolumeVersion((v) => v + 1);
  }

  async function handleRemoveRoutine(programId: string, routineId: string) {
    await removeRoutineFromProgram(programId, routineId);
    setPrograms(
      programs.map((p) =>
        p.id === programId
          ? { ...p, routines: p.routines?.filter((r) => r.id !== routineId) }
          : p
      )
    );
    setVolumeVersion((v) => v + 1);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Programs</h1>

      <div className="flex gap-3 items-center">
        <Input
          placeholder="New program name..."
          value={newProgramName}
          onChange={(e) => setNewProgramName(e.target.value)}
          className="max-w-xs"
          onKeyDown={(e) => e.key === "Enter" && handleCreateProgram()}
        />
        <div className="flex items-center gap-1.5">
          <Input
            type="number"
            min="1"
            max="7"
            value={newProgramDays}
            onChange={(e) => setNewProgramDays(e.target.value)}
            className="w-16 text-center"
          />
          <span className="text-xs text-muted-foreground whitespace-nowrap">days/week</span>
        </div>
        <Button onClick={handleCreateProgram} disabled={!newProgramName.trim()} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Create
        </Button>
      </div>

      {programs.length === 0 && (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <p className="text-muted-foreground">No programs yet. Create your first one above.</p>
        </div>
      )}

      <div className="space-y-4">
        {programs.map((program) => (
          <div key={program.id} className="rounded-xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div className="flex items-center gap-4">
                {editingProgramId === program.id ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editingProgramName}
                      onChange={(e) => setEditingProgramName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameProgram(program.id ?? "");
                        if (e.key === "Escape") setEditingProgramId(null);
                      }}
                      onBlur={() => handleRenameProgram(program.id ?? "")}
                      autoFocus
                      className="h-8 max-w-[200px] text-sm font-semibold"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                      onClick={() => handleRenameProgram(program.id ?? "")}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 group">
                    <h3 className="font-semibold">{program.name}</h3>
                    <button
                      className="rounded-md p-1 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground transition-all"
                      onClick={() => {
                        setEditingProgramId(program.id ?? null);
                        setEditingProgramName(program.name ?? "");
                      }}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <Input
                    type="number"
                    min="1"
                    max="7"
                    value={program.trainingDaysPerWeek ?? 3}
                    onChange={(e) => {
                      const days = parseInt(e.target.value);
                      if (days >= 1 && days <= 7) {
                        setPrograms(programs.map((p) => p.id === program.id ? { ...p, trainingDaysPerWeek: days } : p));
                      }
                    }}
                    className="h-7 w-16 text-center text-xs"
                  />
                  <span className="text-xs">days/week</span>
                  {(program.trainingDaysPerWeek ?? 3) !== (committedDays[program.id ?? ""] ?? 3) && (
                    <Button
                      variant="default"
                      size="sm"
                      className="h-7 px-2 text-xs gap-1"
                      onClick={() => handleUpdateTrainingDays(program.id ?? "", program.trainingDaysPerWeek ?? 3)}
                    >
                      <Check className="h-3 w-3" />
                      Save
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Dialog
                  open={addingTo === program.id}
                  onOpenChange={(open) => {
                    setAddingTo(open ? program.id ?? null : null);
                    if (!open) setSelectedRoutine("");
                  }}
                >
                  <DialogTrigger render={<Button variant="outline" size="sm" className="gap-1.5" />}>
                    <Plus className="h-3.5 w-3.5" />
                    Add Routine
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Routine to {program.name}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Routine</Label>
                        <Select value={selectedRoutine} onValueChange={(v) => v && setSelectedRoutine(v)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select routine">
                              {selectedRoutine
                                ? allRoutines.find((r) => r.id === selectedRoutine)?.name
                                : undefined}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {allRoutines.map((r) => {
                              const alreadyAdded = program.routines?.some((pr) => pr.id === r.id) ?? false;
                              return (
                                <SelectItem key={r.id} value={r.id ?? ""} disabled={alreadyAdded}>
                                  {r.name}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={() => handleAddRoutine(program.id ?? "")}
                        disabled={!selectedRoutine}
                        className="w-full"
                      >
                        Add to Program
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDeleteProgram(program.id ?? "")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="px-5 py-3">
              {(!program.routines || program.routines.length === 0) ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No routines added yet
                </p>
              ) : (
                <div className="divide-y">
                  {program.routines.map((routine) => (
                    <div
                      key={routine.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <ListChecks className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-sm">{routine.name}</span>
                        <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                          {routine.exercises?.length ?? 0} exercises
                        </span>
                      </div>
                      <button
                        className="rounded-md p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        onClick={() => handleRemoveRoutine(program.id ?? "", routine.id ?? "")}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {(program.routines?.length ?? 0) > 0 && (
              <ProgramVolumeIndicator
                programId={program.id ?? ""}
                version={volumeVersion}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
