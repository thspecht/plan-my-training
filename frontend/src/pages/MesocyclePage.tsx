import { useEffect, useState } from "react";
import { getPrograms, generateMesocycle } from "@/api/generated";
import type { ProgramDto, MesocycleDto, MesocycleWeekDto } from "@/api/model";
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
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function MesocyclePage() {
  const [programs, setPrograms] = useState<ProgramDto[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [weeks, setWeeks] = useState(4);
  const [startingMultiplier, setStartingMultiplier] = useState(100);
  const [weeklyIncrement, setWeeklyIncrement] = useState(10);
  const [includeDeload, setIncludeDeload] = useState(true);
  const [mesocycle, setMesocycle] = useState<MesocycleDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    getPrograms().then((res) => {
      setPrograms(res.data);
      setLoading(false);
    });
  }, []);

  async function handleGenerate() {
    if (!selectedProgramId) return;
    setGenerating(true);
    try {
      const res = await generateMesocycle({
        programId: selectedProgramId,
        weeks,
        startingMultiplierPercent: startingMultiplier,
        weeklyIncrementPercent: weeklyIncrement,
        includeDeload,
      });
      setMesocycle(res.data);
    } finally {
      setGenerating(false);
    }
  }

  if (loading) {
    return <div className="py-10 text-center text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mesocycle Planner</h1>
        <p className="text-muted-foreground">
          Plan progressive volume increases across weeks with optional deload.
        </p>
      </div>

      <div className="grid gap-4 rounded-lg border p-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <Label>Program</Label>
          <Select value={selectedProgramId} onValueChange={(v) => v && setSelectedProgramId(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select a program">
                {selectedProgramId
                  ? programs.find((p) => p.id === selectedProgramId)?.name
                  : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {programs.map((p) => (
                <SelectItem key={p.id} value={p.id!}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Weeks (2–12)</Label>
          <Input
            type="number"
            min={2}
            max={12}
            value={weeks}
            onChange={(e) => setWeeks(Number(e.target.value))}
          />
        </div>

        <div className="space-y-2">
          <Label>Starting Volume (%)</Label>
          <Input
            type="number"
            min={50}
            max={150}
            value={startingMultiplier}
            onChange={(e) => setStartingMultiplier(Number(e.target.value))}
          />
        </div>

        <div className="space-y-2">
          <Label>Weekly Increment (%)</Label>
          <Input
            type="number"
            min={0}
            max={50}
            value={weeklyIncrement}
            onChange={(e) => setWeeklyIncrement(Number(e.target.value))}
          />
        </div>

        <div className="flex items-end gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={includeDeload}
              onChange={(e) => setIncludeDeload(e.target.checked)}
              className="h-4 w-4 rounded border-input"
            />
            Include Deload Week
          </label>
        </div>

        <div className="flex items-end">
          <Button onClick={handleGenerate} disabled={!selectedProgramId || generating}>
            {generating ? "Generating..." : "Generate Mesocycle"}
          </Button>
        </div>
      </div>

      {mesocycle && mesocycle.weekPlan && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">
            {mesocycle.programName} — {mesocycle.weeks}-Week Mesocycle
          </h2>

          <div className="grid gap-3">
            {mesocycle.weekPlan.map((week: MesocycleWeekDto) => (
              <WeekCard key={week.weekNumber} week={week} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function WeekCard({ week }: { week: MesocycleWeekDto }) {
  const multiplierPercent = ((week.volumeMultiplier ?? 1) * 100).toFixed(0);
  const totalVolume = (week.projectedVolume ?? []).reduce(
    (sum, v) => sum + (v.volume ?? 0),
    0
  );

  return (
    <div
      className={`rounded-lg border p-4 ${week.isDeload ? "border-blue-500/30 bg-blue-500/5" : ""}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Week {week.weekNumber}</span>
          {week.isDeload && (
            <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-xs font-medium text-blue-400">
              Deload
            </span>
          )}
        </div>
        <div className="text-right text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{multiplierPercent}%</span> volume
          <span className="ml-2">({totalVolume.toFixed(1)} total sets)</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(week.projectedVolume ?? []).map((vol) => (
          <span
            key={vol.muscleGroup}
            className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs"
          >
            <span
              className={`h-2 w-2 rounded-full ${MUSCLE_GROUP_COLORS[vol.muscleGroup ?? ""] ?? "bg-gray-400"}`}
            />
            {formatMuscleGroup(vol.muscleGroup ?? "")} {(vol.volume ?? 0).toFixed(1)}
          </span>
        ))}
      </div>
    </div>
  );
}
