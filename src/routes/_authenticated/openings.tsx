// Job openings: browse with automatic eligibility check, or publish new drives.
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, CheckCircle2, MapPin, Plus, Search, Trash2, XCircle } from "lucide-react";
import {
  useApplicationsQuery,
  useCompaniesQuery,
  useDepartments,
  useOpeningsQuery,
  usePlacementMutations,
  useRoles,
  useStudentProfile,
} from "@/hooks/usePlacement";
import { checkEligibility, type Company, type JobOpening } from "@/lib/placement";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/openings")({
  head: () => ({
    meta: [
      { title: "Job Openings & Eligibility | Campus Placement System" },
      {
        name: "description",
        content:
          "Browse campus drives with automatic eligibility checks on CGPA, department, backlogs and skills, then apply in one click.",
      },
      { property: "og:title", content: "Job Openings & Eligibility | Campus Placement System" },
      {
        property: "og:description",
        content: "Every drive is matched against your profile before you apply.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OpeningsPage,
});

function OpeningsPage() {
  const { isOfficer, isCompany } = useRoles();
  const { data: openings = [] } = useOpeningsQuery();
  const { data: companies = [] } = useCompaniesQuery();
  const { data: applications = [] } = useApplicationsQuery();
  const { data: profile } = useStudentProfile();
  const { apply, removeOpening } = usePlacementMutations();
  const [query, setQuery] = useState("");
  const [onlyEligible, setOnlyEligible] = useState(false);

  const canManage = isOfficer || isCompany;
  const companyById = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.id, c])),
    [companies],
  );
  const appliedIds = new Set(applications.map((a) => a.opening_id));

  const rows = openings
    .map((o) => ({ opening: o, result: checkEligibility(profile ?? null, o) }))
    .filter(({ opening, result }) => {
      const company = companyById[opening.company_id];
      const haystack = `${opening.role} ${company?.name ?? ""} ${opening.location ?? ""} ${opening.required_skills.join(" ")}`;
      if (query && !haystack.toLowerCase().includes(query.toLowerCase())) return false;
      if (onlyEligible && !result.eligible) return false;
      return true;
    });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Job openings</h1>
          <p className="text-sm text-muted-foreground">
            Eligibility is checked automatically against your placement profile.
          </p>
        </div>
        {canManage && <OpeningDialog companies={companies} />}
      </header>

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search company, role, skill or location"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button
          variant={onlyEligible ? "default" : "outline"}
          onClick={() => setOnlyEligible((v) => !v)}
        >
          Eligible only
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map(({ opening, result }) => {
          const company = companyById[opening.company_id];
          const applied = appliedIds.has(opening.id);
          return (
            <Card key={opening.id} className="flex flex-col">
              <CardHeader className="gap-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="truncate text-base">{opening.role}</CardTitle>
                    <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                      <Building2 className="h-3.5 w-3.5" />
                      {company?.name ?? "Company"}
                      {opening.location && (
                        <>
                          <MapPin className="ml-2 h-3.5 w-3.5" />
                          {opening.location}
                        </>
                      )}
                    </p>
                  </div>
                  <Badge
                    className={
                      result.eligible
                        ? "shrink-0 bg-success/15 text-success"
                        : "shrink-0 bg-destructive/15 text-destructive"
                    }
                  >
                    {result.eligible ? (
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                    ) : (
                      <XCircle className="mr-1 h-3 w-3" />
                    )}
                    {result.eligible ? "Eligible" : "Not eligible"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3 text-sm">
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge className="bg-muted text-muted-foreground">
                    {opening.package_lpa ? `${opening.package_lpa} LPA` : "Package NA"}
                  </Badge>
                  <Badge className="bg-muted text-muted-foreground">
                    Min CGPA {opening.min_cgpa}
                  </Badge>
                  <Badge className="bg-muted text-muted-foreground">
                    Backlogs ≤ {opening.max_backlogs}
                  </Badge>
                  <Badge className="bg-muted text-muted-foreground">
                    {opening.vacancies} vacancies
                  </Badge>
                  {opening.deadline && (
                    <Badge className="bg-muted text-muted-foreground">
                      Apply by {opening.deadline}
                    </Badge>
                  )}
                </div>

                {opening.description && (
                  <p className="text-muted-foreground">{opening.description}</p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {opening.required_skills.map((skill) => (
                    <Badge
                      key={skill}
                      className={
                        result.matched.includes(skill.toLowerCase())
                          ? "bg-success/15 text-success"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                    <span>Skill match</span>
                    <span>{result.matchPercent}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${result.matchPercent}%` }}
                    />
                  </div>
                </div>

                {!result.eligible && (
                  <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
                    {result.reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                )}

                <div className="mt-auto flex gap-2 pt-2">
                  <Button
                    className="flex-1"
                    disabled={!result.eligible || applied || apply.isPending}
                    onClick={() => apply.mutate(opening.id)}
                  >
                    {applied ? "Applied" : "Apply now"}
                  </Button>
                  {canManage && (
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Delete opening"
                      onClick={() => removeOpening.mutate(opening.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {rows.length === 0 && (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          No openings match your filters yet.
        </p>
      )}
    </div>
  );
}

function OpeningDialog({ companies }: { companies: Company[] }) {
  const { addOpening, addCompany } = usePlacementMutations();
  const { data: departments = [] } = useDepartments();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<JobOpening>>({
    min_cgpa: 6,
    max_backlogs: 0,
    vacancies: 1,
  });
  const [skills, setSkills] = useState("");
  const [depts, setDepts] = useState<string[]>([]);
  const [newCompany, setNewCompany] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.company_id || !form.role) return;
    addOpening.mutate(
      {
        company_id: form.company_id,
        role: form.role,
        package_lpa: form.package_lpa ? Number(form.package_lpa) : null,
        min_cgpa: Number(form.min_cgpa ?? 0),
        max_backlogs: Number(form.max_backlogs ?? 0),
        vacancies: Number(form.vacancies ?? 1),
        location: form.location ?? null,
        description: form.description ?? null,
        deadline: form.deadline || null,
        eligible_departments: depts,
        required_skills: skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      { onSuccess: () => setOpen(false) },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          New opening
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Publish a drive</DialogTitle>
          <DialogDescription>Eligibility rules apply to every applicant.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-2">
            <Label>Company</Label>
            <Select
              value={form.company_id ?? ""}
              onValueChange={(v) => setForm({ ...form, company_id: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <Input
                placeholder="…or add a new company"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                disabled={!newCompany}
                onClick={() =>
                  addCompany.mutate(
                    { name: newCompany },
                    { onSuccess: () => setNewCompany("") },
                  )
                }
              >
                Add
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <Input
              id="role"
              required
              value={form.role ?? ""}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="pkg">Package (LPA)</Label>
              <Input
                id="pkg"
                type="number"
                step="0.1"
                value={form.package_lpa ?? ""}
                onChange={(e) => setForm({ ...form, package_lpa: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="loc">Location</Label>
              <Input
                id="loc"
                value={form.location ?? ""}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cgpa">Min CGPA</Label>
              <Input
                id="cgpa"
                type="number"
                step="0.1"
                value={form.min_cgpa ?? 0}
                onChange={(e) => setForm({ ...form, min_cgpa: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bk">Max backlogs</Label>
              <Input
                id="bk"
                type="number"
                value={form.max_backlogs ?? 0}
                onChange={(e) => setForm({ ...form, max_backlogs: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="vac">Vacancies</Label>
              <Input
                id="vac"
                type="number"
                value={form.vacancies ?? 1}
                onChange={(e) => setForm({ ...form, vacancies: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dl">Deadline</Label>
              <Input
                id="dl"
                type="date"
                value={form.deadline ?? ""}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="skills">Required skills (comma separated)</Label>
            <Input
              id="skills"
              placeholder="Python, SQL, Pandas"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label>Eligible departments (leave empty for all)</Label>
            <div className="flex flex-wrap gap-2">
              {departments.map((d) => {
                const active = depts.includes(d.code);
                return (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() =>
                      setDepts(
                        active ? depts.filter((c) => c !== d.code) : [...depts, d.code],
                      )
                    }
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {d.code}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="desc">Description</Label>
            <Textarea
              id="desc"
              rows={3}
              value={form.description ?? ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={addOpening.isPending}>
              Publish opening
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
