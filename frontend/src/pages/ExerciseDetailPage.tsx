import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getExerciseById, createExercise, updateExercise, deleteExercise, getExerciseAlternatives } from "@/api/generated";
import type {
  MuscleGroupRatingDto,
  MuscleGroupRatingDtoMuscleGroup,
  MuscleGroupRatingDtoEffectiveness,
  ExerciseDtoEquipment,
  ExerciseAlternativeDto,
} from "@/api/model";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Plus, Save, Trash2, X } from "lucide-react";

const MUSCLE_GROUPS: MuscleGroupRatingDtoMuscleGroup[] = [
  "CHEST", "BACK", "LATS", "QUADS", "HAMSTRINGS", "GLUTES", "CALVES",
  "FRONT_DELT", "SIDE_DELT", "REAR_DELT", "BICEPS", "TRICEPS", "FOREARMS", "TRAPS", "ABS",
];

const EFFECTIVENESS_VALUES: MuscleGroupRatingDtoEffectiveness[] = [
  "FULL", "HIGH", "MEDIUM", "LOW", "ZERO",
];

const EQUIPMENT_VALUES: ExerciseDtoEquipment[] = [
  "BARBELL", "DUMBBELL", "CABLE", "MACHINE", "BODYWEIGHT", "EZ_BAR",
];

const EFFECTIVENESS_BAR_COLORS: Record<string, string> = {
  FULL: "bg-emerald-500",
  HIGH: "bg-sky-500",
  MEDIUM: "bg-amber-500",
  LOW: "bg-orange-400",
  ZERO: "bg-gray-300",
};

const EFFECTIVENESS_SEGMENT_COLORS: Record<string, string> = {
  FULL: "bg-emerald-500 text-white border-emerald-500",
  HIGH: "bg-sky-500 text-white border-sky-500",
  MEDIUM: "bg-amber-500 text-white border-amber-500",
  LOW: "bg-orange-400 text-white border-orange-400",
  ZERO: "bg-zinc-200 text-zinc-600 border-zinc-200",
};

export function ExerciseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === "new";

  const [name, setName] = useState("");
  const [equipment, setEquipment] = useState<ExerciseDtoEquipment>("BARBELL");
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroupRatingDto[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [originalName, setOriginalName] = useState("");
  const [originalEquipment, setOriginalEquipment] = useState<ExerciseDtoEquipment>("BARBELL");
  const [originalMuscleGroups, setOriginalMuscleGroups] = useState<MuscleGroupRatingDto[]>([]);
  const [alternatives, setAlternatives] = useState<ExerciseAlternativeDto[]>([]);

  const isDirty = isNew
    ? true
    : name !== originalName ||
      equipment !== originalEquipment ||
      JSON.stringify(muscleGroups) !== JSON.stringify(originalMuscleGroups);

  useEffect(() => {
    if (!isNew && id) {
      getExerciseById(id)
        .then((res) => {
          setName(res.data.name ?? "");
          setEquipment(res.data.equipment ?? "BARBELL");
          setMuscleGroups(res.data.muscleGroups ?? []);
          setOriginalName(res.data.name ?? "");
          setOriginalEquipment(res.data.equipment ?? "BARBELL");
          setOriginalMuscleGroups(res.data.muscleGroups ?? []);
        })
        .catch(() => navigate("/"))
        .finally(() => setLoading(false));

      getExerciseAlternatives(id)
        .then((res) => setAlternatives(res.data))
        .catch(() => setAlternatives([]));
    }
  }, [id, isNew, navigate]);

  function addMuscleGroup() {
    const usedGroups = muscleGroups.map((mg) => mg.muscleGroup);
    const available = MUSCLE_GROUPS.find((g) => !usedGroups.includes(g));
    if (available) {
      setMuscleGroups([...muscleGroups, { muscleGroup: available, effectiveness: "MEDIUM" }]);
    }
  }

  function removeMuscleGroup(index: number) {
    setMuscleGroups(muscleGroups.filter((_, i) => i !== index));
  }

  function updateMuscleGroup(index: number, field: keyof MuscleGroupRatingDto, value: string) {
    const updated = [...muscleGroups];
    updated[index] = { ...updated[index], [field]: value };
    setMuscleGroups(updated);
  }

  async function handleSave() {
    if (!name.trim() || muscleGroups.length === 0) return;
    setSaving(true);
    try {
      if (isNew) {
        await createExercise({ name, equipment, muscleGroups });
        navigate("/");
      } else if (id) {
        const res = await updateExercise(id, { name, equipment, muscleGroups });
        setName(res.data.name ?? "");
        setEquipment(res.data.equipment ?? "BARBELL");
        setMuscleGroups(res.data.muscleGroups ?? []);
        setOriginalName(res.data.name ?? "");
        setOriginalEquipment(res.data.equipment ?? "BARBELL");
        setOriginalMuscleGroups(res.data.muscleGroups ?? []);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!id || isNew) return;
    await deleteExercise(id);
    navigate("/");
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-md bg-muted" />
        <div className="h-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-8">
      <button
        onClick={() => navigate("/")}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 rounded-md"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to exercises
      </button>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">
          {isNew ? "New Exercise" : name}
        </h1>
        {!isNew && (
          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-1.5" />
            Delete
          </Button>
        )}
      </div>

      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Details</h2>
        <div className="rounded-xl border bg-card p-5 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Exercise Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bench Press"
              className="max-w-sm"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="equipment">Equipment</Label>
            <Select
              value={equipment}
              onValueChange={(v) => v && setEquipment(v as ExerciseDtoEquipment)}
            >
              <SelectTrigger id="equipment" className="max-w-sm">
                <SelectValue>
                  {(value: string) => value ? formatEquipment(value) : "Select equipment"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {EQUIPMENT_VALUES.map((e) => (
                  <SelectItem key={e} value={e} label={formatEquipment(e)}>
                    {formatEquipment(e)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Muscle Groups</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={addMuscleGroup}
            disabled={muscleGroups.length >= MUSCLE_GROUPS.length}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>

        <div className="rounded-xl border bg-card">
          {muscleGroups.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-muted-foreground">No muscle groups assigned yet</p>
              <Button variant="outline" size="sm" onClick={addMuscleGroup} className="mt-3 gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Add muscle group
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {muscleGroups.map((mg, index) => (
                <div key={index} className="flex items-center gap-4 px-5 py-3">
                  <Select
                    value={mg.muscleGroup}
                    onValueChange={(v) => v && updateMuscleGroup(index, "muscleGroup", v)}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue>
                        {(value: string) => value ? formatMuscleGroup(value) : "Select muscle group"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {MUSCLE_GROUPS.map((g) => (
                        <SelectItem key={g} value={g} label={formatMuscleGroup(g)}>
                          {formatMuscleGroup(g)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex flex-1 items-center gap-3">
                    <div className="inline-flex rounded-lg border overflow-hidden">
                      {EFFECTIVENESS_VALUES.map((e) => (
                        <button
                          key={e}
                          type="button"
                          onClick={() => updateMuscleGroup(index, "effectiveness", e)}
                          className={`px-2.5 py-1 text-[11px] font-medium border-r last:border-r-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:z-10 focus-visible:relative ${
                            mg.effectiveness === e
                              ? EFFECTIVENESS_SEGMENT_COLORS[e]
                              : "bg-background text-muted-foreground hover:bg-muted border-transparent"
                          }`}
                        >
                          {e === "ZERO" ? "None" : e.charAt(0) + e.slice(1).toLowerCase()}
                        </button>
                      ))}
                    </div>

                    <div className="hidden sm:flex flex-1 items-center gap-2">
                      <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${EFFECTIVENESS_BAR_COLORS[mg.effectiveness ?? "ZERO"]}`}
                          style={{ width: effectivenessToPercent(mg.effectiveness) }}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => removeMuscleGroup(index)}
                    className="rounded-md p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {!isNew && alternatives.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Similar Exercises</h2>
          <div className="rounded-xl border bg-card divide-y">
            {alternatives.map((alt) => (
              <Link
                key={alt.exercise?.id}
                to={`/exercises/${alt.exercise?.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium">{alt.exercise?.name}</span>
                  <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-muted">
                    {formatEquipment(alt.exercise?.equipment ?? "")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-16 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${Math.round((alt.similarityScore ?? 0) * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">
                    {Math.round((alt.similarityScore ?? 0) * 100)}%
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="flex gap-3 pt-2">
        {isNew ? (
          <>
            <Button onClick={handleSave} disabled={saving || !name.trim() || muscleGroups.length === 0}>
              {saving ? "Creating..." : "Create Exercise"}
            </Button>
            <Button variant="ghost" onClick={() => navigate("/")}>
              Cancel
            </Button>
          </>
        ) : (
          <Button
            onClick={handleSave}
            disabled={saving || !isDirty || !name.trim() || muscleGroups.length === 0}
            className="gap-1.5"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        )}
      </div>
    </div>
  );
}

function formatMuscleGroup(name: string): string {
  return name
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function effectivenessToPercent(effectiveness: string | undefined): string {
  switch (effectiveness) {
    case "FULL": return "100%";
    case "HIGH": return "75%";
    case "MEDIUM": return "50%";
    case "LOW": return "25%";
    default: return "0%";
  }
}

function formatEquipment(name: string): string {
  return name
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
