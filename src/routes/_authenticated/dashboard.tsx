// Dashboard: totals, status breakdown, charts, reminders and journey tracker.
import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CalendarClock, Briefcase, TrendingUp } from "lucide-react";
import { useInternships } from "@/hooks/useInternships";
import { STATUSES, STATUS_META, daysUntil, type Status } from "@/lib/internships";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard | InternTrack Internship Tracker" },
      {
        name: "description",
        content:
          "See total internship applications, status breakdown, upcoming deadlines and interview reminders at a glance.",
      },
      { property: "og:title", content: "Dashboard | InternTrack" },
      {
        property: "og:description",
        content: "Your internship application statistics and upcoming deadlines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data = [], isLoading } = useInternships();

  const counts = useMemo(() => {
    const base = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>;
    for (const item of data) base[item.status] = (base[item.status] ?? 0) + 1;
    return base;
  }, [data]);

  const total = data.length;
  const active = total - counts["rejected"];
  const successRate = total ? Math.round((counts["selected"] / total) * 100) : 0;


  // Deadlines within the next 30 days, soonest first.
  const upcomingDeadlines = data
    .filter((i) => {
      const d = daysUntil(i.deadline);
      return d !== null && d >= 0 && d <= 30;
    })
    .sort((a, b) => (a.deadline! < b.deadline! ? -1 : 1));

  const upcomingInterviews = data
    .filter((i) => i.interview_date && new Date(i.interview_date) >= new Date())
    .sort((a, b) => (a.interview_date! < b.interview_date! ? -1 : 1));

  const barData = STATUSES.map((s) => ({
    name: STATUS_META[s].label,
    value: counts[s],
    fill: STATUS_META[s].chart,
  }));
  const pieData = barData.filter((d) => (d.value ?? 0) > 0);

  // Journey: how far the furthest application has progressed.
  const journeyStep = data.reduce((max, i) => Math.max(max, STATUS_META[i.status].step), 0);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold sm:text-3xl">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Your internship search at a glance.</p>
        </div>
        <Link
          to="/internships"
          className="shrink-0 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Manage applications
        </Link>
      </header>

      {/* Reminder banner for deadlines inside 7 days */}
      {upcomingDeadlines.some((i) => (daysUntil(i.deadline) ?? 99) <= 7) && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          <p className="text-sm">
            You have{" "}
            <strong>
              {upcomingDeadlines.filter((i) => (daysUntil(i.deadline) ?? 99) <= 7).length}
            </strong>{" "}
            application deadline(s) within the next 7 days. Don&apos;t miss them!
          </p>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Briefcase} label="Total applications" value={total} />
        <StatCard icon={TrendingUp} label="Active pipeline" value={active} />
        <StatCard icon={CalendarClock} label="Interviews scheduled" value={upcomingInterviews.length} />
        <StatCard icon={TrendingUp} label="Offer rate" value={`${successRate}%`} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {STATUSES.map((s) => (
          <Card key={s} className="surface-gradient">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${STATUS_META[s].dot}`} />
                <span className="truncate text-sm text-muted-foreground">
                  {STATUS_META[s].label}
                </span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold">{counts[s]}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Applications by status</CardTitle>
            <CardDescription>How your pipeline is distributed.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "0.5rem",
                    color: "var(--color-popover-foreground)",
                  }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {barData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status share</CardTitle>
            <CardDescription>Proportion of every stage.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {pieData.length === 0 ? (
              <EmptyHint loading={isLoading} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "0.5rem",
                      color: "var(--color-popover-foreground)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Internship journey</CardTitle>
          <CardDescription>Furthest stage reached across all applications.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Progress value={(journeyStep / 5) * 100} />
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {["Saved", "Applied", "Assessment", "Interview", "Selected"].map((label, index) => (
              <span
                key={label}
                className={`rounded-full px-2.5 py-1 ${
                  index < journeyStep ? "bg-primary/15 text-primary" : "bg-muted"
                }`}
              >
                {label}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming deadlines</CardTitle>
            <CardDescription>Next 30 days.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingDeadlines.length === 0 && (
              <p className="text-sm text-muted-foreground">No deadlines coming up.</p>
            )}
            {upcomingDeadlines.map((item) => {
              const days = daysUntil(item.deadline)!;
              return (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.company}</p>
                    <p className="truncate text-xs text-muted-foreground">{item.role}</p>
                  </div>
                  <Badge className={days <= 3 ? "bg-destructive/15 text-destructive" : "bg-warning/15 text-warning"}>
                    {days === 0 ? "Today" : `${days}d left`}
                  </Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming interviews</CardTitle>
            <CardDescription>Scheduled conversations.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingInterviews.length === 0 && (
              <p className="text-sm text-muted-foreground">No interviews scheduled yet.</p>
            )}
            {upcomingInterviews.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.company}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.role}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(item.interview_date!).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Briefcase;
  label: string;
  value: string | number;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="font-display text-2xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyHint({ loading }: { loading: boolean }) {
  return (
    <div className="grid h-full place-items-center text-sm text-muted-foreground">
      {loading ? "Loading…" : "Add your first application to see stats."}
    </div>
  );
}
