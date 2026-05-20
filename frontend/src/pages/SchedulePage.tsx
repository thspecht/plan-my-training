import { useEffect, useState } from "react";
import { getPrograms } from "@/api/generated";
import type { ProgramDto, RoutineDto } from "@/api/model";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <Card key={i} className="animate-pulse bg-muted h-48" />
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
            <Select value={selectedProgramId} onValueChange={setSelectedProgramId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a program" />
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

      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {weekSchedule.map((day, i) => (
          <Card key={i} className={`flex flex-col h-full ${day.isRest ? 'bg-muted/30 border-dashed' : 'bg-card'}`}>
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                {day.dayName}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 flex-1 flex flex-col">
              {day.isRest ? (
                <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm font-medium">
                  REST
                </div>
              ) : (
                <div className="flex flex-col gap-3 h-full">
                  <div className="font-semibold text-base border-b pb-2">
                    {day.routine?.name || "Workout"}
                  </div>
                  <div className="flex-1 overflow-y-auto pr-1 space-y-2">
                    {day.routine?.exercises && day.routine.exercises.length > 0 ? (
                      day.routine.exercises.map((ex) => (
                        <div key={ex.id} className="text-sm bg-muted/50 p-2 rounded-md">
                          <div className="font-medium truncate" title={ex.exerciseName}>{ex.exerciseName}</div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {ex.sets} sets × {ex.reps} reps
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-sm text-muted-foreground italic">No exercises added.</div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
