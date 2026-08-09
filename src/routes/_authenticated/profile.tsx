// Student profile: personal details plus GitHub / LinkedIn links.
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Github, Linkedin } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile | InternTrack" },
      {
        name: "description",
        content:
          "Keep your student details, college info and GitHub / LinkedIn links up to date.",
      },
      { property: "og:title", content: "Profile | InternTrack" },
      { property: "og:description", content: "Your student profile and portfolio links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

type Profile = {
  id: string;
  full_name: string | null;
  college: string | null;
  course: string | null;
  graduation_year: number | null;
  bio: string | null;
  github_url: string | null;
  linkedin_url: string | null;
};

function ProfilePage() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Partial<Profile>>({});
  const [saving, setSaving] = useState(false);
  const [email, setEmail] = useState("");

  const { data } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      setEmail(auth.user?.email ?? "");
      const { data: row, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", auth.user!.id)
        .maybeSingle();
      if (error) throw error;
      return row as Profile | null;
    },
  });

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase.from("profiles").upsert({
      id: auth.user!.id,
      full_name: form.full_name ?? null,
      college: form.college ?? null,
      course: form.course ?? null,
      graduation_year: form.graduation_year ? Number(form.graduation_year) : null,
      bio: form.bio ?? null,
      github_url: form.github_url ?? null,
      linkedin_url: form.linkedin_url ?? null,
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["profile"] });
    toast.success("Profile saved");
  };

  const set = (key: keyof Profile, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const initials = (form.full_name ?? email ?? "?").slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Profile</h1>
        <p className="text-sm text-muted-foreground">Details recruiters usually ask for.</p>
      </header>

      <Card className="surface-gradient">
        <CardContent className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-6">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary font-display text-xl font-bold text-primary-foreground">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold">
              {form.full_name || "Add your name"}
            </p>
            <p className="truncate text-sm text-muted-foreground">{email}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-sm">
              {form.github_url && (
                <a
                  className="inline-flex items-center gap-1.5 text-primary hover:underline"
                  href={form.github_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github className="h-4 w-4" /> GitHub
                </a>
              )}
              {form.linkedin_url && (
                <a
                  className="inline-flex items-center gap-1.5 text-primary hover:underline"
                  href={form.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Linkedin className="h-4 w-4" /> LinkedIn
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Student details</CardTitle>
          <CardDescription>Used across your internship tracker.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={form.full_name ?? ""}
                onChange={(e) => set("full_name", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="college">College</Label>
              <Input
                id="college"
                value={form.college ?? ""}
                onChange={(e) => set("college", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="course">Course / branch</Label>
              <Input
                id="course"
                value={form.course ?? ""}
                onChange={(e) => set("course", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="year">Graduation year</Label>
              <Input
                id="year"
                type="number"
                min={1990}
                max={2100}
                value={form.graduation_year ?? ""}
                onChange={(e) => set("graduation_year", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="github">GitHub URL</Label>
              <Input
                id="github"
                type="url"
                placeholder="https://github.com/username"
                value={form.github_url ?? ""}
                onChange={(e) => set("github_url", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input
                id="linkedin"
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={form.linkedin_url ?? ""}
                onChange={(e) => set("linkedin_url", e.target.value)}
              />
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="bio">About me</Label>
              <Textarea
                id="bio"
                rows={4}
                value={form.bio ?? ""}
                onChange={(e) => set("bio", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save profile"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
