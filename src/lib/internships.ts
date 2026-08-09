// Shared types + helpers for internship records.
// All data access goes through the Lovable Cloud client (row-level security
// guarantees a student only ever sees their own rows).
import { supabase } from "@/integrations/supabase/client";

export const STATUSES = [
  "saved",
  "applied",
  "assessment",
  "interview",
  "selected",
  "rejected",
] as const;

export type Status = (typeof STATUSES)[number];

export type Internship = {
  id: string;
  user_id: string;
  company: string;
  role: string;
  location: string | null;
  application_link: string | null;
  date_applied: string | null;
  deadline: string | null;
  status: Status;
  stipend: string | null;
  skills: string[];
  interview_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type InternshipInput = Omit<
  Internship,
  "id" | "user_id" | "created_at" | "updated_at"
>;

/** Label + colour token + journey weight for each pipeline stage. */
export const STATUS_META: Record<
  Status,
  { label: string; badge: string; dot: string; chart: string; step: number }
> = {
  saved: {
    label: "Saved",
    badge: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
    chart: "var(--color-chart-6)",
    step: 1,
  },
  applied: {
    label: "Applied",
    badge: "bg-info/15 text-info",
    dot: "bg-info",
    chart: "var(--color-chart-1)",
    step: 2,
  },
  assessment: {
    label: "Assessment",
    badge: "bg-chart-2/20 text-chart-2",
    dot: "bg-chart-2",
    chart: "var(--color-chart-2)",
    step: 3,
  },
  interview: {
    label: "Interview",
    badge: "bg-brand/20 text-brand",
    dot: "bg-brand",
    chart: "var(--color-chart-3)",
    step: 4,
  },
  selected: {
    label: "Selected",
    badge: "bg-success/15 text-success",
    dot: "bg-success",
    chart: "var(--color-chart-4)",
    step: 5,
  },
  rejected: {
    label: "Rejected",
    badge: "bg-destructive/15 text-destructive",
    dot: "bg-destructive",
    chart: "var(--color-chart-5)",
    step: 0,
  },
};

export const emptyInternship = (): InternshipInput => ({
  company: "",
  role: "",
  location: "",
  application_link: "",
  date_applied: null,
  deadline: null,
  status: "saved",
  stipend: "",
  skills: [],
  interview_date: null,
  notes: "",
});

// ---- Data access -----------------------------------------------------------

export async function fetchInternships(): Promise<Internship[]> {
  const { data, error } = await supabase
    .from("internships")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Internship[];
}

export async function createInternship(input: InternshipInput) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");
  const { error } = await supabase
    .from("internships")
    .insert({ ...input, user_id: auth.user.id });
  if (error) throw error;
}

export async function updateInternship(id: string, input: InternshipInput) {
  const { error } = await supabase.from("internships").update(input).eq("id", id);
  if (error) throw error;
}

export async function deleteInternship(id: string) {
  const { error } = await supabase.from("internships").delete().eq("id", id);
  if (error) throw error;
}

// ---- Utilities -------------------------------------------------------------

export function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const target = new Date(date);
  const today = new Date();
  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** Turns the internship list into CSV text for the export button. */
export function toCsv(rows: Internship[]): string {
  const cols: (keyof Internship)[] = [
    "company",
    "role",
    "location",
    "status",
    "stipend",
    "location",
    "date_applied",
    "deadline",
    "interview_date",
    "application_link",
    "skills",
    "notes",
  ];
  const escape = (value: unknown) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;
  const header = cols.join(",");
  const body = rows
    .map((row) =>
      cols
        .map((col) =>
          escape(Array.isArray(row[col]) ? (row[col] as string[]).join("; ") : row[col]),
        )
        .join(","),
    )
    .join("\n");
  return `${header}\n${body}`;
}

export function downloadCsv(rows: Internship[]) {
  const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `internships-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
