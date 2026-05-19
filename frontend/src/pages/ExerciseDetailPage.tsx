import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getExerciseById, createExercise, deleteExercise } from "@/api/generated";
import type {
  MuscleGroupRatingDto,
  MuscleGroupRatingDtoMuscleGroup,
  MuscleGroupRatingDtoEffectiveness,
} from "@/api/model";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MUSCLE_GROUPS: MuscleGroupRatingDtoMuscleGroup[] = [
  "CHEST", "BACK", "LATS", "QUADS", "HAMSTRINGS", "GLUTES", "CALVES",
  "FRONT_DELT", "SIDE_DELT", "REAR_DELT", "BICEPS", "TRICEPS", "FOREARMS", "TRAPS", "ABS",
];

const EFFECTIVENESS_VALUES: MuscleGroupRatingDtoEffectiveness[] = [
  "FULL", "HIGH", "MEDIUM", "LOW", "ZERO",
];

export function ExerciseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === "new";

  const [name, setName] = useState("");
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroupRatingDto[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew && id) {
      getExerciseById(id)
        .then((res) => {
          setName(res.data.name ?? "");
          setMuscleGroups(res.data.muscleGroups ?? []);
        })
        .catch(() => navigate("/"))
        .finally(() => setLoading(false));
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
      await createExercise({ name, muscleGroups });
      navigate("/");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!id || isNew) return;
    await deleteExercise(id);
    navigate("/");
  }

  if (loading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">
          {isNew ? "New Exercise" : name}
        </h1>
        {!isNew && (
          <Button variant="destructive" onClick={handleDelete}>
            Delete
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Exercise name"
              disabled={!isNew}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Muscle Groups</CardTitle>
          {isNew && (
            <Button
              variant="outline"
              size="sm"
              onClick={addMuscleGroup}
              disabled={muscleGroups.length >= MUSCLE_GROUPS.length}
            >
              Add
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {muscleGroups.length === 0 && (
            <p className="text-muted-foreground text-sm">No muscle groups assigned</p>
          )}
          {muscleGroups.map((mg, index) => (
            <div key={index} className="flex items-center gap-3">
              <Select
                value={mg.muscleGroup}
                onValueChange={(v) => v && updateMuscleGroup(index, "muscleGroup", v)}
                disabled={!isNew}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MUSCLE_GROUPS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {formatMuscleGroup(g)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={mg.effectiveness}
                onValueChange={(v) => v && updateMuscleGroup(index, "effectiveness", v)}
                disabled={!isNew}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EFFECTIVENESS_VALUES.map((e) => (
                    <SelectItem key={e} value={e}>
                      {e}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {isNew && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeMuscleGroup(index)}
                >
                  Remove
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {isNew && (
        <div className="flex gap-3">
          <Button onClick={handleSave} disabled={saving || !name.trim() || muscleGroups.length === 0}>
            {saving ? "Saving..." : "Create Exercise"}
          </Button>
          <Button variant="outline" onClick={() => navigate("/")}>
            Cancel
          </Button>
        </div>
      )}

      {!isNew && (
        <Button variant="outline" onClick={() => navigate("/")}>
          Back to Exercises
        </Button>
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
