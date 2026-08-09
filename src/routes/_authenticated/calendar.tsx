// Calendar view of deadlines and interviews.
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useInternships } from "@/hooks/useInternships";
import { STATUS_META } from "@/lib/internships";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar | InternTrack" },
      {
        name: "description",
        content: "A calendar of every internship deadline and scheduled interview.",
      },
      { property: "og:title", content: "Calendar | InternTrack" },
      {
        property: "og:description",
        content: "See your internship deadlines and interviews on a calendar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
});

const key = (date: Date) => date.toISOString().slice(0, 10);

function CalendarPage() {
  const { data = [] } = useInternships();
  const [selected, setSelected] = useState<Date | undefined>(new Date());

  // Group every dated item by YYYY-MM-DD so the calendar can highlight days.
  const events = useMemo(() => {
    const map = new Map<string, { label: string; kind: "deadline" | "interview"; status: string }[]>();
    for (const item of data) {
      if (item.deadline) {
        const list = map.get(item.deadline) ?? [];
        list.push({ label: `${item.company} — ${item.role}`, kind: "deadline", status: item.status });
        map.set(item.deadline, list);
      }
      if (item.interview_date) {
        const day = key(new Date(item.interview_date));
        const list = map.get(day) ?? [];
        list.push({ label: `${item.company} — ${item.role}`, kind: "interview", status: item.status });
        map.set(day, list);
      }
    }
    return map;
  }, [data]);

  const deadlineDays = data.filter((i) => i.deadline).map((i) => new Date(`${i.deadline}T00:00:00`));
  const interviewDays = data
    .filter((i) => i.interview_date)
    .map((i) => new Date(i.interview_date!));

  const dayEvents = selected ? (events.get(key(selected)) ?? []) : [];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Calendar</h1>
        <p className="text-sm text-muted-foreground">Deadlines and interviews in one view.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)]">
        <Card>
          <CardContent className="p-3">
            <Calendar
              mode="single"
              selected={selected}
              onSelect={setSelected}
              className="pointer-events-auto p-3"
              modifiers={{ deadline: deadlineDays, interview: interviewDays }}
              modifiersClassNames={{
                deadline: "bg-warning/20 text-warning font-semibold rounded-md",
                interview: "bg-primary/20 text-primary font-semibold rounded-md",
              }}
            />
            <div className="flex flex-wrap gap-3 px-3 pb-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-warning" /> Deadline
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Interview
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {selected
                ? selected.toLocaleDateString(undefined, { dateStyle: "full" })
                : "Pick a date"}
            </CardTitle>
            <CardDescription>{dayEvents.length} event(s) on this day.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {dayEvents.length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing scheduled.</p>
            )}
            {dayEvents.map((event, index) => (
              <div
                key={`${event.label}-${index}`}
                className="flex items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{event.label}</p>
                  <p className="text-xs capitalize text-muted-foreground">{event.kind}</p>
                </div>
                <Badge className={STATUS_META[event.status as keyof typeof STATUS_META].badge}>
                  {STATUS_META[event.status as keyof typeof STATUS_META].label}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
