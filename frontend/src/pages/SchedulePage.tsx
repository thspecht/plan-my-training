import { useEffect, useState } from "react";
import { getPrograms } from "@/api/generated";
import type { ProgramDto, RoutineDto } from "@/api/model";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const getTrainingPattern = (days: number): boolean[] => {
  switch (days) {
    case 1: return [true, false, false, false, false, false, false];
    case 2: return [true, false, false, true, false, false, false];
    case 3: return [true, false, true, false, true, false, false];
    case 4: return [true, true, false, true, true, false, false];
    case 5: return [true, true, true, false, true, true, false];
    case 6: return [true, true, true, true, true, true, false];
    case 7: return [true, true, true, true, true, true, true];
    default: return [false, false, false, false, false, false, false];
  }
};

export function SchedulePage() {
  const [programs, setPrograms] = useState<ProgramDto[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await getPrograms();
        const data = response.data || [];
        setPrograms(data);
        if (data.length > 0) {
          setSelectedProgramId(data[0].id || "");
        }
      } catch (error) {
        console.error("Failed to fetch programs", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrograms();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-full flex-col gap-6 p-6 md:p-8 overflow-y-auto">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Schedule</h1>
          <p className="text-muted-foreground mt-2">Loading your training schedule...</p>
        </div>
        <div className="space-y-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (programs.length === 0) {
    return (
      <div className="flex h-full flex-col gap-6 p-6 md:p-8 overflow-y-auto">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Schedule</h1>
          <p className="text-muted-foreground mt-2">Plan your weekly training.</p>
        </div>
        <div className="flex flex-col items-center justify-center p-12 border border-dashed rounded-xl bg-card text-center text-muted-foreground">
          <p>No programs available to schedule.</p>
          <p className="text-sm">Create a program first to see your schedule.</p>
        </div>
      </div>
    );
  }

  const selectedProgram = programs.find((p) => p.id === selectedProgramId) || programs[0];
  const trainingDays = selectedProgram.trainingDaysPerWeek || 0;
  const pattern = getTrainingPattern(trainingDays);
  const routines = selectedProgram.routines || [];

  let routineIndex = 0;
  const weekSchedule: { dayName: string; isRest: boolean; routine?: RoutineDto }[] = pattern.map((isTraining, i) => {
    if (isTraining && routines.length > 0) {
      const routine = routines[routineIndex % routines.length];
      routineIndex++;
      return { dayName: DAYS_OF_WEEK[i], isRest: false, routine };
    }
    return { dayName: DAYS_OF_WEEK[i], isRest: true };
  });

  return (
    <div className="flex h-full flex-col gap-6 p-6 md:p-8 overflow-y-auto">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Schedule</h1>
          <p className="text-muted-foreground mt-2">Your weekly training plan.</p>
        </div>
        {programs.length > 1 && (
          <div className="w-full md:w-64">
            <Select value={selectedProgramId} onValueChange={(v) => v && setSelectedProgramId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a program">
                  {selectedProgramId
                    ? programs.find((p) => p.id === selectedProgramId)?.name
                    : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {programs.map((program) => (
                  <SelectItem key={program.id} value={program.id || ""}>
                    {program.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="space-y-2">
        {weekSchedule.map((day, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 rounded-xl border px-5 py-3 ${day.isRest ? 'bg-muted/30 border-dashed' : 'bg-card'}`}
          >
            <div className="w-24 shrink-0">
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                {day.dayName}
              </span>
            </div>

            {day.isRest ? (
              <span className="text-sm font-medium text-muted-foreground">REST</span>
            ) : (
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm shrink-0">{day.routine?.name || "Workout"}</span>
                  <div className="flex flex-wrap gap-2">
                    {day.routine?.exercises && day.routine.exercises.length > 0 ? (
                      day.routine.exercises.map((ex) => (
                        <span
                          key={ex.id}
                          className="inline-flex items-center gap-1.5 text-xs bg-muted/50 px-2.5 py-1 rounded-md"
                        >
                          <span className="font-medium">{ex.exerciseName}</span>
                          <span className="text-muted-foreground">{ex.sets}×{ex.reps}</span>
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground italic">No exercises</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
