// Add / edit dialog for a single internship application.
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  STATUSES,
  STATUS_META,
  emptyInternship,
  type Internship,
  type InternshipInput,
  type Status,
} from "@/lib/internships";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Internship | null;
  onSubmit: (values: InternshipInput) => Promise<void>;
};

export function InternshipDialog({ open, onOpenChange, initial, onSubmit }: Props) {
  const [values, setValues] = useState<InternshipInput>(emptyInternship());
  const [skillText, setSkillText] = useState("");
  const [saving, setSaving] = useState(false);

  // Load the selected row into the form whenever the dialog opens.
  useEffect(() => {
    if (!open) return;
    if (initial) {
      const { id: _id, user_id: _u, created_at: _c, updated_at: _up, ...rest } = initial;
      setValues(rest);
      setSkillText(initial.skills.join(", "));
    } else {
      setValues(emptyInternship());
      setSkillText("");
    }
  }, [open, initial]);

  const set = <K extends keyof InternshipInput>(key: K, value: InternshipInput[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        ...values,
        skills: skillText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{initial ? "Edit application" : "Add application"}</DialogTitle>
          <DialogDescription>
            Track every detail of this internship so nothing slips through.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="company">Company *</Label>
            <Input
              id="company"
              required
              value={values.company}
              onChange={(e) => set("company", e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="role">Job role *</Label>
            <Input
              id="role"
              required
              value={values.role}
              onChange={(e) => set("role", e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={values.location ?? ""}
              onChange={(e) => set("location", e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="stipend">Salary / stipend</Label>
            <Input
              id="stipend"
              placeholder="e.g. ₹25,000 / month"
              value={values.stipend ?? ""}
              onChange={(e) => set("stipend", e.target.value)}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="link">Application link</Label>
            <Input
              id="link"
              type="url"
              placeholder="https://"
              value={values.application_link ?? ""}
              onChange={(e) => set("application_link", e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={values.status}
              onValueChange={(v) => set("status", v as Status)}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_META[s].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="applied">Date applied</Label>
            <Input
              id="applied"
              type="date"
              value={values.date_applied ?? ""}
              onChange={(e) => set("date_applied", e.target.value || null)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="deadline">Deadline</Label>
            <Input
              id="deadline"
              type="date"
              value={values.deadline ?? ""}
              onChange={(e) => set("deadline", e.target.value || null)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="interview">Interview date &amp; time</Label>
            <Input
              id="interview"
              type="datetime-local"
              value={values.interview_date ? values.interview_date.slice(0, 16) : ""}
              onChange={(e) =>
                set(
                  "interview_date",
                  e.target.value ? new Date(e.target.value).toISOString() : null,
                )
              }
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="skills">Required skills (comma separated)</Label>
            <Input
              id="skills"
              placeholder="React, SQL, Python"
              value={skillText}
              onChange={(e) => setSkillText(e.target.value)}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              rows={3}
              value={values.notes ?? ""}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : initial ? "Save changes" : "Add application"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
