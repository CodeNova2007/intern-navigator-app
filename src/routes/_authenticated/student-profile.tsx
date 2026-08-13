// Student placement profile: academics, skills, certifications and preferences.
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { X } from "lucide-react";
import { useDepartments, useStudentProfile } from "@/hooks/usePlacement";
import { validateProfile, type StudentProfile } from "@/lib/placement";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/student-profile")({
  head: () => ({
    meta: [
      { title: "Placement Profile | Campus Placement System" },
      {
        name: "description",
        content:
          "Enter roll number, department, CGPA, backlogs, skills, certifications and preferred roles used for placement eligibility checks.",
      },
      { property: "og:title", content: "Placement Profile | Campus Placement System" },
      {
        property: "og:description",
        content: "The academic and skill details recruiters check before shortlisting you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudentProfilePage,
});

type Form = Partial<StudentProfile>;

function StudentProfilePage() {
  const { data, save } = useStudentProfile();
  const { data: departments = [] } = useDepartments();
  const [form, setForm] = useState<Form>({ backlogs: 0, skills: [], certifications: [], preferred_roles: [] });

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const set = <K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const errors = validateProfile(form);
    if (errors.length) {
      errors.forEach((e) => toast.error(e));
      return;
    }
    save.mutate({
      roll_no: form.roll_no ?? null,
      full_name: form.full_name ?? null,
      phone: form.phone ?? null,
      department: form.department ?? null,
      year: form.year ? Number(form.year) : null,
      cgpa: form.cgpa ? Number(form.cgpa) : null,
      backlogs: Number(form.backlogs ?? 0),
      skills: form.skills ?? [],
      certifications: form.certifications ?? [],
      preferred_roles: form.preferred_roles ?? [],
      resume_url: form.resume_url ?? null,
    });
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Placement profile</h1>
        <p className="text-sm text-muted-foreground">
          These details drive the automatic eligibility checker.
        </p>
      </header>

      <form onSubmit={submit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Academic details</CardTitle>
            <CardDescription>Validated with regular expressions before saving.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" id="name">
              <Input
                id="name"
                value={form.full_name ?? ""}
                onChange={(e) => set("full_name", e.target.value)}
              />
            </Field>
            <Field label="Roll number" id="roll">
              <Input
                id="roll"
                placeholder="21CSE045"
                value={form.roll_no ?? ""}
                onChange={(e) => set("roll_no", e.target.value)}
              />
            </Field>
            <Field label="Phone" id="phone">
              <Input
                id="phone"
                placeholder="9876543210"
                value={form.phone ?? ""}
                onChange={(e) => set("phone", e.target.value)}
              />
            </Field>
            <Field label="Department" id="dept">
              <Select
                value={form.department ?? ""}
                onValueChange={(v) => set("department", v)}
              >
                <SelectTrigger id="dept">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d.code} value={d.code}>
                      {d.code} — {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Year of study" id="year">
              <Input
                id="year"
                type="number"
                min={1}
                max={5}
                value={form.year ?? ""}
                onChange={(e) => set("year", Number(e.target.value))}
              />
            </Field>
            <Field label="CGPA" id="cgpa">
              <Input
                id="cgpa"
                type="number"
                step="0.01"
                min={0}
                max={10}
                value={form.cgpa ?? ""}
                onChange={(e) => set("cgpa", Number(e.target.value))}
              />
            </Field>
            <Field label="Active backlogs" id="backlogs">
              <Input
                id="backlogs"
                type="number"
                min={0}
                value={form.backlogs ?? 0}
                onChange={(e) => set("backlogs", Number(e.target.value))}
              />
            </Field>
            <Field label="Resume link" id="resume">
              <Input
                id="resume"
                type="url"
                placeholder="https://drive.google.com/…"
                value={form.resume_url ?? ""}
                onChange={(e) => set("resume_url", e.target.value)}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Skills & preferences</CardTitle>
            <CardDescription>Stored as unique sets and matched against openings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <TagInput
              label="Skills"
              placeholder="Python, SQL, Django…"
              values={form.skills ?? []}
              onChange={(v) => set("skills", v)}
            />
            <TagInput
              label="Certifications"
              placeholder="AWS Cloud Practitioner…"
              values={form.certifications ?? []}
              onChange={(v) => set("certifications", v)}
            />
            <TagInput
              label="Preferred roles"
              placeholder="Data Analyst, Backend Developer…"
              values={form.preferred_roles ?? []}
              onChange={(v) => set("preferred_roles", v)}
            />
          </CardContent>
        </Card>

        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save placement profile"}
        </Button>
      </form>
    </div>
  );
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function TagInput({
  label,
  placeholder,
  values,
  onChange,
}: {
  label: string;
  placeholder: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const items = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!items.length) return;
    // Set keeps the collection unique.
    onChange([...new Set([...values, ...items])]);
    setDraft("");
  };

  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <Input
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={add}>
          Add
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {values.map((value) => (
            <Badge key={value} className="gap-1 bg-primary/10 text-primary">
              {value}
              <button
                type="button"
                aria-label={`Remove ${value}`}
                onClick={() => onChange(values.filter((v) => v !== value))}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
