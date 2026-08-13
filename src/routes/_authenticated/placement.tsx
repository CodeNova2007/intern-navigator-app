// Placement dashboard: role setup, KPIs, analytics charts and CSV reports.
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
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
import { Building2, Download, GraduationCap, Percent, Users } from "lucide-react";
import {
  useApplicationsQuery,
  useCompaniesQuery,
  useOpeningsQuery,
  useRoles,
  useStudentProfile,
  useStudentsQuery,
} from "@/hooks/usePlacement";
import {
  APPLICATION_STATUSES,
  APP_STATUS_META,
  countBy,
  downloadReport,
  mean,
  stdDev,
} from "@/lib/placement";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/placement")({
  head: () => ({
    meta: [
      { title: "Placement Dashboard | Campus Placement System" },
      {
        name: "description",
        content:
          "Placement analytics for students, placement officers and recruiters: applications, shortlists, offers, CGPA statistics and skill demand.",
      },
      { property: "og:title", content: "Placement Dashboard | Campus Placement System" },
      {
        property: "og:description",
        content: "Track applications, shortlists, offers and placement analytics in one dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlacementDashboard,
});

function PlacementDashboard() {
  const { roles, isOfficer, isStudent, claim, isLoading: rolesLoading } = useRoles();
  const { data: applications = [] } = useApplicationsQuery();
  const { data: openings = [] } = useOpeningsQuery();
  const { data: companies = [] } = useCompaniesQuery();
  const { data: students = [] } = useStudentsQuery(isOfficer);
  const { data: profile } = useStudentProfile();
  const [code, setCode] = useState("");

  const companyById = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.id, c])),
    [companies],
  );
  const openingById = useMemo(() => Object.fromEntries(openings.map((o) => [o.id, o])), [openings]);
  const studentById = useMemo(() => Object.fromEntries(students.map((s) => [s.id, s])), [students]);

  const statusCounts = useMemo(
    () => countBy(applications, (a) => a.status),
    [applications],
  );
  const placed = statusCounts["selected"] ?? 0;
  const totalStudents = isOfficer ? students.length : profile ? 1 : 0;
  const placementPct = totalStudents ? Math.round((placed / totalStudents) * 100) : 0;

  // NumPy-style numeric summary of CGPA.
  const cgpas = students.map((s) => Number(s.cgpa)).filter((n) => !Number.isNaN(n) && n > 0);
  const placedCgpas = applications
    .filter((a) => a.status === "selected")
    .map((a) => Number(studentById[a.student_id]?.cgpa))
    .filter((n) => !Number.isNaN(n) && n > 0);

  const statusData = APPLICATION_STATUSES.map((s) => ({
    name: APP_STATUS_META[s].label,
    value: statusCounts[s] ?? 0,
    fill: APP_STATUS_META[s].chart,
  }));

  const companyData = Object.entries(
    countBy(
      applications.filter((a) => a.status === "selected"),
      (a) => companyById[openingById[a.opening_id]?.company_id ?? ""]?.name,
    ),
  ).map(([name, value]) => ({ name, value }));

  const departmentData = Object.entries(
    countBy(
      applications.filter((a) => a.status === "selected"),
      (a) => studentById[a.student_id]?.department,
    ),
  ).map(([name, value]) => ({ name, value }));

  // Skill demand across all published openings (set/dictionary work).
  const skillDemand = Object.entries(
    countBy(
      openings.flatMap((o) => o.required_skills.map((s) => ({ s }))),
      (r) => r.s,
    ),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  const cgpaBuckets = ["<6", "6-7", "7-8", "8-9", "9-10"].map((label) => ({
    name: label,
    value: cgpas.filter((c) => {
      if (label === "<6") return c < 6;
      const [lo, hi] = label.split("-").map(Number) as [number, number];
      return c >= lo && c < hi + (hi === 10 ? 0.01 : 0);
    }).length,
  }));

  if (!rolesLoading && roles.length === 0) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <header>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Choose your role</h1>
          <p className="text-sm text-muted-foreground">
            The placement system works differently for each kind of user.
          </p>
        </header>
        <Card>
          <CardContent className="space-y-4 p-6">
            <RoleButton
              title="Student"
              detail="Build a placement profile, check eligibility and apply to companies."
              onClick={() => claim.mutate({ role: "student" })}
            />
            <RoleButton
              title="Company / Recruiter"
              detail="Register your company, publish openings and shortlist applicants."
              onClick={() => claim.mutate({ role: "company" })}
            />
            <div className="rounded-xl border p-4">
              <p className="font-medium">Placement Officer</p>
              <p className="mb-3 text-sm text-muted-foreground">
                Full access to students, companies, shortlisting and analytics. Needs the placement
                cell access code.
              </p>
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="grid gap-1.5">
                  <Label htmlFor="code" className="sr-only">
                    Access code
                  </Label>
                  <Input
                    id="code"
                    placeholder="Access code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>
                <Button onClick={() => claim.mutate({ role: "officer", code })} disabled={!code}>
                  Activate
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold sm:text-3xl">
            Placement dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Signed in as {roles.map((r) => r.toUpperCase()).join(" + ") || "…"}
          </p>
        </div>
        <Button
          variant="outline"
          className="shrink-0"
          disabled={!applications.length}
          onClick={() =>
            downloadReport(
              "placement-report",
              applications.map((a) => ({
                company: companyById[openingById[a.opening_id]?.company_id ?? ""]?.name ?? "",
                role: openingById[a.opening_id]?.role ?? "",
                roll_no: studentById[a.student_id]?.roll_no ?? "",
                department: studentById[a.student_id]?.department ?? "",
                cgpa: studentById[a.student_id]?.cgpa ?? "",
                status: a.status,
                interview_date: a.interview_date ?? "",
                applied_on: a.created_at.slice(0, 10),
              })),
            )
          }
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Export report</span>
        </Button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Users} label={isOfficer ? "Registered students" : "My profile"} value={totalStudents} />
        <Kpi icon={Building2} label="Companies / openings" value={`${companies.length} / ${openings.length}`} />
        <Kpi icon={GraduationCap} label="Applications" value={applications.length} />
        <Kpi icon={Percent} label="Offers / placement %" value={`${placed} · ${placementPct}%`} />
      </section>

      {isOfficer && (
        <section className="grid gap-4 sm:grid-cols-3">
          <Stat label="Average CGPA" value={mean(cgpas).toFixed(2)} />
          <Stat label="Std deviation" value={stdDev(cgpas).toFixed(2)} />
          <Stat label="Avg CGPA of placed" value={mean(placedCgpas).toFixed(2)} />
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Applications by status" description="Where every application stands.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {statusData.map((d) => (
                  <Cell key={d.name} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Skill demand" description="Most requested skills across openings.">
          {skillDemand.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillDemand} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" width={90} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="var(--color-chart-1)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Company-wise offers" description="Selected students per company.">
          {companyData.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={companyData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90}>
                  {companyData.map((d, i) => (
                    <Cell key={d.name} fill={`var(--color-chart-${(i % 6) + 1})`} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title={isOfficer ? "CGPA distribution" : "Department-wise offers"}
          description={isOfficer ? "How student CGPAs are spread." : "Offers grouped by department."}
        >
          {(isOfficer ? cgpaBuckets : departmentData).every((d) => d.value === 0) ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={isOfficer ? cgpaBuckets : departmentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="var(--color-chart-3)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </section>

      {isStudent && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">My placement snapshot</CardTitle>
            <CardDescription>Straight from your placement profile.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 text-sm">
            <Badge className="bg-muted text-muted-foreground">
              Roll no: {profile?.roll_no || "—"}
            </Badge>
            <Badge className="bg-muted text-muted-foreground">
              Dept: {profile?.department || "—"}
            </Badge>
            <Badge className="bg-muted text-muted-foreground">CGPA: {profile?.cgpa ?? "—"}</Badge>
            <Badge className="bg-muted text-muted-foreground">
              Backlogs: {profile?.backlogs ?? 0}
            </Badge>
            <Badge className="bg-muted text-muted-foreground">
              Skills: {profile?.skills.length ?? 0}
            </Badge>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

const tooltipStyle = {
  background: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: "0.5rem",
  color: "var(--color-popover-foreground)",
};

function RoleButton({
  title,
  detail,
  onClick,
}: {
  title: string;
  detail: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl border p-4 text-left transition-colors hover:border-primary hover:bg-accent"
    >
      <p className="font-medium">{title}</p>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </button>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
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
          <p className="font-display text-xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="surface-gradient">
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-display text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="h-72">{children}</CardContent>
    </Card>
  );
}

function Empty() {
  return (
    <div className="grid h-full place-items-center text-sm text-muted-foreground">
      Not enough data yet.
    </div>
  );
}
