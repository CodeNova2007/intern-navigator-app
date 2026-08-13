// Placement system: shared types, the eligibility engine and small helpers.
// Mirrors the Python module `placement/services/eligibility.py` in the Django
// version of this project (see DJANGO_PROJECT.md).
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "student" | "officer" | "company";

export type Department = { code: string; name: string };

export type StudentProfile = {
  id: string;
  roll_no: string | null;
  full_name: string | null;
  phone: string | null;
  department: string | null;
  year: number | null;
  cgpa: number | null;
  backlogs: number;
  skills: string[];
  certifications: string[];
  preferred_roles: string[];
  resume_url: string | null;
};

export type Company = {
  id: string;
  owner_id: string | null;
  name: string;
  industry: string | null;
  website: string | null;
  description: string | null;
};

export type JobOpening = {
  id: string;
  company_id: string;
  role: string;
  package_lpa: number | null;
  min_cgpa: number;
  max_backlogs: number;
  eligible_departments: string[];
  required_skills: string[];
  vacancies: number;
  location: string | null;
  description: string | null;
  deadline: string | null;
  created_at: string;
};

export const APPLICATION_STATUSES = [
  "applied",
  "shortlisted",
  "interviewed",
  "selected",
  "rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type Application = {
  id: string;
  opening_id: string;
  student_id: string;
  status: ApplicationStatus;
  interview_date: string | null;
  notes: string | null;
  created_at: string;
};

export const APP_STATUS_META: Record<
  ApplicationStatus,
  { label: string; badge: string; chart: string; step: number }
> = {
  applied: { label: "Applied", badge: "bg-info/15 text-info", chart: "var(--color-chart-1)", step: 1 },
  shortlisted: {
    label: "Shortlisted",
    badge: "bg-chart-2/20 text-chart-2",
    chart: "var(--color-chart-2)",
    step: 2,
  },
  interviewed: {
    label: "Interviewed",
    badge: "bg-brand/20 text-brand",
    chart: "var(--color-chart-3)",
    step: 3,
  },
  selected: {
    label: "Selected",
    badge: "bg-success/15 text-success",
    chart: "var(--color-chart-4)",
    step: 4,
  },
  rejected: {
    label: "Rejected",
    badge: "bg-destructive/15 text-destructive",
    chart: "var(--color-chart-5)",
    step: 0,
  },
};

// ---- Validation (regex, mirrors the Django `validators.py`) -----------------

export const PATTERNS = {
  email: /^[\w.+-]+@[\w-]+\.[\w.]{2,}$/,
  phone: /^[6-9]\d{9}$/,
  // Configurable rather than hard-coded to one college: 2 digits, 2-4 letters, 3 digits
  rollNo: /^\d{2}[A-Z]{2,4}\d{3}$/i,
};

export function validateProfile(p: Partial<StudentProfile>): string[] {
  const errors: string[] = [];
  if (p.roll_no && !PATTERNS.rollNo.test(p.roll_no))
    errors.push("Roll number must look like 21CSE045 (year + branch + number).");
  if (p.phone && !PATTERNS.phone.test(p.phone))
    errors.push("Phone number must be 10 digits starting with 6-9.");
  if (p.cgpa != null && (p.cgpa < 0 || p.cgpa > 10)) errors.push("CGPA must be between 0 and 10.");
  if (p.year != null && (p.year < 1 || p.year > 5)) errors.push("Year must be between 1 and 5.");
  return errors;
}

// ---- Eligibility engine ------------------------------------------------------

export type EligibilityResult = {
  eligible: boolean;
  reasons: string[];
  matched: string[];
  missing: string[];
  matchPercent: number;
};

/**
 * Checks a student against one opening.
 * Uses set logic for skills and simple control statements for each rule –
 * exactly the structure of the Python `EligibilityChecker` class.
 */
export function checkEligibility(
  student: StudentProfile | null,
  opening: JobOpening,
): EligibilityResult {
  const required = new Set(opening.required_skills.map((s) => s.toLowerCase()));
  const owned = new Set((student?.skills ?? []).map((s) => s.toLowerCase()));
  const matched = [...required].filter((s) => owned.has(s));
  const missing = [...required].filter((s) => !owned.has(s));
  const matchPercent = required.size ? Math.round((matched.length / required.size) * 100) : 100;

  const reasons: string[] = [];
  if (!student) {
    return {
      eligible: false,
      reasons: ["Complete your placement profile first."],
      matched: [],
      missing: [...required],
      matchPercent: 0,
    };
  }
  if (student.cgpa == null) reasons.push("CGPA missing in your profile.");
  else if (Number(student.cgpa) < Number(opening.min_cgpa))
    reasons.push(`CGPA ${student.cgpa} is below the required ${opening.min_cgpa}.`);

  if (!student.department) reasons.push("Department missing in your profile.");
  else if (
    opening.eligible_departments.length > 0 &&
    !opening.eligible_departments.includes(student.department)
  )
    reasons.push(`Open only to ${opening.eligible_departments.join(", ")}.`);

  if (student.backlogs > opening.max_backlogs)
    reasons.push(`Allows at most ${opening.max_backlogs} backlog(s); you have ${student.backlogs}.`);

  if (missing.length) reasons.push(`Missing skills: ${missing.join(", ")}.`);

  if (opening.deadline && new Date(opening.deadline) < new Date(new Date().toDateString()))
    reasons.push("The application deadline has passed.");

  return { eligible: reasons.length === 0, reasons, matched, missing, matchPercent };
}

// ---- Data access -------------------------------------------------------------

export async function fetchMyRoles(): Promise<AppRole[]> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", auth.user.id);
  if (error) throw error;
  return (data ?? []).map((r) => r.role as AppRole);
}

export async function claimRole(role: AppRole, code?: string) {
  const args = code ? { _role: role, _code: code } : { _role: role };
  const { error } = await supabase.rpc("claim_role", args);
  if (error) throw error;
}

export async function fetchDepartments(): Promise<Department[]> {
  const { data, error } = await supabase.from("departments").select("*").order("code");
  if (error) throw error;
  return (data ?? []) as Department[];
}

export async function fetchMyStudentProfile(): Promise<StudentProfile | null> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase
    .from("student_profiles")
    .select("*")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (error) throw error;
  return (data as StudentProfile | null) ?? null;
}

export async function saveStudentProfile(input: Partial<StudentProfile>) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { error } = await supabase
    .from("student_profiles")
    .upsert({ ...input, id: auth.user.id } as never);
  if (error) throw error;
}

export async function fetchCompanies(): Promise<Company[]> {
  const { data, error } = await supabase.from("companies").select("*").order("name");
  if (error) throw error;
  return (data ?? []) as Company[];
}

export async function fetchOpenings(): Promise<JobOpening[]> {
  const { data, error } = await supabase
    .from("job_openings")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as JobOpening[];
}

export async function fetchApplications(): Promise<Application[]> {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Application[];
}

export async function fetchAllStudents(): Promise<StudentProfile[]> {
  const { data, error } = await supabase.from("student_profiles").select("*").order("roll_no");
  if (error) throw error;
  return (data ?? []) as StudentProfile[];
}

export async function applyToOpening(openingId: string) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { error } = await supabase
    .from("applications")
    .insert({ opening_id: openingId, student_id: auth.user.id });
  if (error) throw error;
}

export async function withdrawApplication(id: string) {
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) throw error;
}

export async function updateApplicationStatus(
  id: string,
  patch: { status?: ApplicationStatus; interview_date?: string | null; notes?: string | null },
) {
  const { error } = await supabase.from("applications").update(patch).eq("id", id);
  if (error) throw error;
}

export async function createCompany(input: Partial<Company>) {
  const { error } = await supabase.from("companies").insert(input as never);
  if (error) throw error;
}

export async function createOpening(input: Partial<JobOpening>) {
  const { error } = await supabase.from("job_openings").insert(input as never);
  if (error) throw error;
}

export async function deleteOpening(id: string) {
  const { error } = await supabase.from("job_openings").delete().eq("id", id);
  if (error) throw error;
}

// ---- Analytics helpers (the NumPy / Pandas equivalents) -----------------------

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export const stdDev = (xs: number[]) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};

/** groupBy → the equivalent of a Pandas `df.groupby(key).size()`. */
export function countBy<T>(rows: T[], key: (row: T) => string | null | undefined) {
  const out: Record<string, number> = {};
  for (const row of rows) {
    const k = key(row);
    if (!k) continue;
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

export function toCsvRows(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]!);
  const escape = (v: unknown) =>
    `"${String(Array.isArray(v) ? v.join("; ") : (v ?? "")).replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => escape(r[c])).join(","))].join("\n");
}

export function downloadReport(name: string, rows: Record<string, unknown>[]) {
  const blob = new Blob([toCsvRows(rows)], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
