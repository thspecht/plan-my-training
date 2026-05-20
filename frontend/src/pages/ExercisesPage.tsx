import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getExercises } from "@/api/generated";
import type { ExerciseDto, ExerciseDtoEquipment } from "@/api/model";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search, Dumbbell, RotateCcw } from "lucide-react";
import { MuscleGroupIcon } from "@/components/MuscleGroupIcon";

const EFFECTIVENESS_COLORS: Record<string, string> = {
  FULL: "bg-emerald-100 text-emerald-700 border-emerald-200",
  HIGH: "bg-zinc-100 text-zinc-600 border-zinc-200",
  MEDIUM: "bg-zinc-50 text-zinc-500 border-zinc-150",
  LOW: "bg-zinc-50 text-zinc-400 border-zinc-100",
  ZERO: "bg-zinc-50 text-zinc-400 border-zinc-100",
};

const ALL_EQUIPMENT: ExerciseDtoEquipment[] = [
  "BARBELL", "DUMBBELL", "CABLE", "MACHINE", "BODYWEIGHT", "EZ_BAR",
];

const ALL_MUSCLE_GROUPS = [
  "CHEST", "BACK", "LATS", "QUADS", "HAMSTRINGS", "GLUTES", "CALVES",
  "FRONT_DELT", "SIDE_DELT", "REAR_DELT", "BICEPS", "TRICEPS", "FOREARMS", "TRAPS", "ABS",
];

const MUSCLE_GROUP_TILE_COLORS: Record<string, { active: string; dot: string; icon: string }> = {
  CHEST: { active: "bg-rose-500/15 text-rose-700 ring-rose-500/30", dot: "bg-rose-500", icon: "text-rose-500" },
  BACK: { active: "bg-sky-500/15 text-sky-700 ring-sky-500/30", dot: "bg-sky-500", icon: "text-sky-500" },
  LATS: { active: "bg-sky-400/15 text-sky-600 ring-sky-400/30", dot: "bg-sky-400", icon: "text-sky-400" },
  QUADS: { active: "bg-emerald-500/15 text-emerald-700 ring-emerald-500/30", dot: "bg-emerald-500", icon: "text-emerald-500" },
  HAMSTRINGS: { active: "bg-emerald-400/15 text-emerald-600 ring-emerald-400/30", dot: "bg-emerald-400", icon: "text-emerald-400" },
  GLUTES: { active: "bg-teal-500/15 text-teal-700 ring-teal-500/30", dot: "bg-teal-500", icon: "text-teal-500" },
  CALVES: { active: "bg-teal-400/15 text-teal-600 ring-teal-400/30", dot: "bg-teal-400", icon: "text-teal-400" },
  FRONT_DELT: { active: "bg-violet-500/15 text-violet-700 ring-violet-500/30", dot: "bg-violet-500", icon: "text-violet-500" },
  SIDE_DELT: { active: "bg-violet-400/15 text-violet-600 ring-violet-400/30", dot: "bg-violet-400", icon: "text-violet-400" },
  REAR_DELT: { active: "bg-violet-300/15 text-violet-500 ring-violet-300/30", dot: "bg-violet-300", icon: "text-violet-300" },
  BICEPS: { active: "bg-amber-500/15 text-amber-700 ring-amber-500/30", dot: "bg-amber-500", icon: "text-amber-500" },
  TRICEPS: { active: "bg-amber-400/15 text-amber-600 ring-amber-400/30", dot: "bg-amber-400", icon: "text-amber-400" },
  FOREARMS: { active: "bg-orange-400/15 text-orange-600 ring-orange-400/30", dot: "bg-orange-400", icon: "text-orange-400" },
  TRAPS: { active: "bg-indigo-400/15 text-indigo-600 ring-indigo-400/30", dot: "bg-indigo-400", icon: "text-indigo-400" },
  ABS: { active: "bg-pink-400/15 text-pink-600 ring-pink-400/30", dot: "bg-pink-400", icon: "text-pink-400" },
};

export function ExercisesPage() {
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [search, setSearch] = useState("");
  const [filterEquipment, setFilterEquipment] = useState<Set<string>>(new Set(ALL_EQUIPMENT));
  const [filterMuscleGroups, setFilterMuscleGroups] = useState<Set<string>>(new Set(ALL_MUSCLE_GROUPS));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getExercises()
      .then((res) => setExercises(res.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = exercises.filter((e) => {
    const matchesSearch = e.name?.toLowerCase().includes(search.toLowerCase());
    const matchesEquipment =
      filterEquipment.size === ALL_EQUIPMENT.length || filterEquipment.has(e.equipment ?? "");
    const matchesMuscleGroup =
      filterMuscleGroups.size === ALL_MUSCLE_GROUPS.length ||
      e.muscleGroups?.some((mg) => filterMuscleGroups.has(mg.muscleGroup ?? ""));
    return matchesSearch && matchesEquipment && matchesMuscleGroup;
  });

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6">
        <p className="text-sm font-medium text-destructive">Failed to load exercises: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Exercises</h1>
        <Link to="/exercises/new">
          <Button size="sm" className="gap-1.5">
            <Plus className="h-4 w-4" />
            New Exercise
          </Button>
        </Link>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search exercises..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted-foreground shrink-0">Equipment</span>
          <div className="flex flex-wrap gap-1">
            {ALL_EQUIPMENT.map((eq) => {
              const isAllSelected = filterEquipment.size === ALL_EQUIPMENT.length;
              const isActive = filterEquipment.has(eq);
              return (
                <button
                  key={eq}
                  onClick={() => {
                    if (isAllSelected) {
                      setFilterEquipment(new Set([eq]));
                    } else if (isActive && filterEquipment.size === 1) {
                      setFilterEquipment(new Set(ALL_EQUIPMENT));
                    } else if (isActive) {
                      const next = new Set(filterEquipment);
                      next.delete(eq);
                      setFilterEquipment(next);
                    } else {
                      setFilterEquipment(new Set([...filterEquipment, eq]));
                    }
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 ${
                    isActive && !isAllSelected
                      ? "bg-primary/10 text-primary ring-1 ring-inset ring-primary/30"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {formatEquipment(eq)}
                </button>
              );
            })}
          </div>
          {filterEquipment.size < ALL_EQUIPMENT.length && (
            <button
              onClick={() => setFilterEquipment(new Set(ALL_EQUIPMENT))}
              className="ml-auto inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex items-start gap-3">
          <span className="text-xs font-medium text-muted-foreground shrink-0 pt-0.5">Muscles</span>
          <div className="flex flex-wrap gap-1">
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
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 ${
                    isActive && !isAllSelected
                      ? tileColor.active + " ring-1 ring-inset"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <MuscleGroupIcon muscleGroup={mg} size={14} className={isActive && !isAllSelected ? tileColor.icon : "text-muted-foreground/50"} />
                  {formatMuscleGroup(mg)}
                </button>
              );
            })}
          </div>
          {filterMuscleGroups.size < ALL_MUSCLE_GROUPS.length && (
            <button
              onClick={() => setFilterMuscleGroups(new Set(ALL_MUSCLE_GROUPS))}
              className="ml-auto inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Search className="h-12 w-12 text-muted-foreground/30" />
          <p className="mt-4 text-lg font-medium text-foreground">No exercises found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try adjusting your filters or search term.
          </p>
          {(filterEquipment.size < ALL_EQUIPMENT.length || filterMuscleGroups.size < ALL_MUSCLE_GROUPS.length || search) && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4 gap-1.5"
              onClick={() => {
                setFilterEquipment(new Set(ALL_EQUIPMENT));
                setFilterMuscleGroups(new Set(ALL_MUSCLE_GROUPS));
                setSearch("");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear all filters
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          {groupByPrimaryMuscle(filtered).map(([group, groupExercises]) => (
            <section key={group}>
              <div className="mb-4 flex items-center gap-2.5 border-b pb-2">
                <MuscleGroupIcon muscleGroup={group} size={18} className={MUSCLE_GROUP_TILE_COLORS[group]?.icon ?? "text-gray-400"} />
                <h2 className="text-sm font-semibold tracking-wide text-foreground">
                  {formatMuscleGroup(group)}
                </h2>
                <span className="text-xs text-muted-foreground">({groupExercises.length})</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {groupExercises.map((exercise) => (
                  <Link key={exercise.id} to={`/exercises/${exercise.id}`}>
                    <div className="group rounded-xl border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md hover:-translate-y-0.5">
                      <p className="text-sm font-semibold text-card-foreground group-hover:text-primary transition-colors">
                        {exercise.name}
                      </p>
                      {exercise.equipment && (
                        <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground/70">
                          <Dumbbell className="h-2.5 w-2.5" />
                          {formatEquipment(exercise.equipment)}
                        </span>
                      )}
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {exercise.muscleGroups?.map((mg) => (
                          <Badge
                            key={mg.muscleGroup}
                            variant="secondary"
                            className={`text-[10px] border ${EFFECTIVENESS_COLORS[mg.effectiveness ?? "ZERO"]}`}
                          >
                            {formatMuscleGroup(mg.muscleGroup ?? "")}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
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

function formatEquipment(name: string): string {
  return name
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getPrimaryMuscle(exercise: ExerciseDto): string {
  const full = exercise.muscleGroups?.find((mg) => mg.effectiveness === "FULL");
  if (full) return full.muscleGroup ?? "OTHER";
  const highest = exercise.muscleGroups?.[0];
  return highest?.muscleGroup ?? "OTHER";
}

function groupByPrimaryMuscle(exercises: ExerciseDto[]): [string, ExerciseDto[]][] {
  const groups = new Map<string, ExerciseDto[]>();
  for (const exercise of exercises) {
    const primary = getPrimaryMuscle(exercise);
    const list = groups.get(primary) ?? [];
    list.push(exercise);
    groups.set(primary, list);
  }
  return ALL_MUSCLE_GROUPS
    .filter((mg) => groups.has(mg))
    .map((mg) => [mg, groups.get(mg)!] as [string, ExerciseDto[]])
    .concat(
      groups.has("OTHER") ? [["OTHER", groups.get("OTHER")!]] : []
    );
}
