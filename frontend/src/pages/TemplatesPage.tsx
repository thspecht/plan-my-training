import { useEffect, useState } from "react";
import { getTemplates, importTemplate } from "@/api/generated";
import type { ProgramTemplateDto } from "@/api/model";
import { Button } from "@/components/ui/button";
import { Download, Check, CalendarDays, Dumbbell, ListChecks } from "lucide-react";

export function TemplatesPage() {
  const [templates, setTemplates] = useState<ProgramTemplateDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState<string | null>(null);
  const [imported, setImported] = useState<Set<string>>(new Set());

  useEffect(() => {
    getTemplates()
      .then((res) => setTemplates(res.data))
      .finally(() => setLoading(false));
  }, []);

  async function handleImport(templateId: string) {
    setImporting(templateId);
    try {
      await importTemplate(templateId);
      setImported((prev) => new Set(prev).add(templateId));
    } finally {
      setImporting(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-96 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Program Templates</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pre-built programs from popular training methodologies. Import one to get started quickly.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {templates.map((template) => {
          const isImported = imported.has(template.id ?? "");
          const isImporting = importing === template.id;

          return (
            <div key={template.id} className="rounded-xl border bg-card overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{template.name}</h3>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span className="text-xs">{template.trainingDaysPerWeek} days/week</span>
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  {template.description}
                </p>
              </div>

              <div className="px-5 py-3 flex-1">
                <div className="space-y-2">
                  {template.routines?.map((routine, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ListChecks className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-sm font-medium">{routine.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Dumbbell className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {routine.exercises?.length ?? 0} exercises
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-5 py-3 border-t">
                {isImported ? (
                  <Button variant="outline" size="sm" disabled className="w-full gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    <span className="text-emerald-500">Imported</span>
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full gap-2"
                    disabled={isImporting}
                    onClick={() => handleImport(template.id ?? "")}
                  >
                    <Download className="h-4 w-4" />
                    {isImporting ? "Importing..." : "Import Program"}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
