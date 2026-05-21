import { useEffect, useState } from "react";
import { getPrograms, getProgramBalance } from "@/api/generated";
import type { ProgramDto, MuscleBalanceDto, BalanceWarningDto, MuscleGroupVolumeDto } from "@/api/model";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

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

const SEVERITY_STYLES: Record<string, { bg: string; border: string; text: string }> = {
  HIGH: { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-400" },
  MEDIUM: { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-400" },
  LOW: { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-400" },
};

export function BalancePage() {
  const [programs, setPrograms] = useState<ProgramDto[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [balance, setBalance] = useState<MuscleBalanceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    getPrograms().then((res) => {
      setPrograms(res.data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedProgramId) {
      setBalance(null);
      return;
    }
    setAnalyzing(true);
    getProgramBalance(selectedProgramId)
      .then((res) => setBalance(res.data))
      .finally(() => setAnalyzing(false));
  }, [selectedProgramId]);

  if (loading) {
    return <div className="py-10 text-center text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Muscle Balance</h1>
        <p className="text-muted-foreground">
          Analyze push/pull and upper/lower ratios to identify imbalances.
        </p>
      </div>

      <div className="max-w-sm space-y-2">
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

      {analyzing && (
        <div className="py-6 text-center text-muted-foreground">Analyzing...</div>
      )}

      {balance && !analyzing && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <RatioCard
              label="Push : Pull"
              value={balance.pushPullRatio ?? 0}
              description="Ideal range: 0.8–1.2"
            />
            <RatioCard
              label="Upper : Lower"
              value={balance.upperLowerRatio ?? 0}
              description="Common range: 1.0–1.5"
            />
          </div>

          {(balance.warnings ?? []).length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Warnings</h2>
              <div className="space-y-2">
                {(balance.warnings ?? []).map((warning: BalanceWarningDto, i: number) => {
                  const style = SEVERITY_STYLES[warning.severity ?? "MEDIUM"] ?? SEVERITY_STYLES.MEDIUM;
                  return (
                    <div
                      key={i}
                      className={`rounded-lg border p-3 ${style.bg} ${style.border}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold uppercase ${style.text}`}>
                          {warning.severity}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatMuscleGroup(warning.muscleGroup ?? "")}
                        </span>
                      </div>
                      <p className="mt-1 text-sm">{warning.message}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(balance.warnings ?? []).length === 0 && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
              <p className="font-medium text-emerald-400">Program is well balanced!</p>
              <p className="mt-1 text-sm text-muted-foreground">
                No imbalances detected in push/pull or upper/lower ratios.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Volume Breakdown</h2>
            <div className="space-y-2">
              {(balance.volumes ?? []).map((vol: MuscleGroupVolumeDto) => {
                const maxVolume = Math.max(
                  ...(balance.volumes ?? []).map((v) => v.volume ?? 0)
                );
                const width = maxVolume > 0 ? ((vol.volume ?? 0) / maxVolume) * 100 : 0;
                return (
                  <div key={vol.muscleGroup} className="flex items-center gap-3">
                    <span className="w-28 text-sm">{formatMuscleGroup(vol.muscleGroup ?? "")}</span>
                    <div className="flex-1">
                      <div className="h-5 overflow-hidden rounded-md bg-muted">
                        <div
                          className={`h-full rounded-md transition-all ${MUSCLE_GROUP_COLORS[vol.muscleGroup ?? ""] ?? "bg-gray-400"}`}
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                    <span className="w-16 text-right text-sm font-medium">
                      {(vol.volume ?? 0).toFixed(1)} sets
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RatioCard({
  label,
  value,
  description,
}: {
  label: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value.toFixed(2)}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
