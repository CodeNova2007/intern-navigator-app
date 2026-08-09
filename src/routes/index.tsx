// Public landing page for the internship tracker.
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart3,
  CalendarDays,
  GraduationCap,
  ListChecks,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "InternTrack — Internship Application Tracker for Students" },
      {
        name: "description",
        content:
          "Track internship applications, deadlines, assessments and interviews in one clean dashboard built for college students.",
      },
      { property: "og:title", content: "InternTrack — Internship Application Tracker" },
      {
        property: "og:description",
        content:
          "One dashboard for every internship application, deadline and interview.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const features = [
  {
    icon: ListChecks,
    title: "Full application pipeline",
    body: "Saved, applied, assessment, interview, selected or rejected — every stage tracked with notes and skills.",
  },
  {
    icon: BarChart3,
    title: "Stats that motivate",
    body: "Charts of your pipeline, offer rate and a progress bar for how far your journey has come.",
  },
  {
    icon: CalendarDays,
    title: "Deadlines & interviews",
    body: "A calendar plus reminders so a closing date never surprises you again.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    body: "Your data is tied to your account — nobody else can read it.",
  },
];

function Landing() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="truncate font-display text-lg font-semibold">InternTrack</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Button asChild>
            <Link to={signedIn ? "/dashboard" : "/auth"}>
              {signedIn ? "Open dashboard" : "Sign in"}
            </Link>
          </Button>
        </div>
      </header>

      <main>
        <section className="hero-gradient">
          <div className="mx-auto max-w-3xl px-4 py-24 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              Built for college students
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight sm:text-6xl">
              Every internship application, in one calm dashboard.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              Stop juggling spreadsheets and screenshots. Track deadlines, assessments and
              interviews from the day you save a role to the day you get the offer.
            </p>
            <div className="mt-8 flex justify-center">
              <Button asChild size="lg">
                <Link to={signedIn ? "/dashboard" : "/auth"}>
                  {signedIn ? "Open dashboard" : "Start tracking free"}
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardContent className="flex gap-4 p-6">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold">{feature.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{feature.body}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        InternTrack — a student internship tracker.
      </footer>
    </div>
  );
}
