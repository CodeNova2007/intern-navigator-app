import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  BriefcaseBusiness,
  Check,
  Code2,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Menu,
  Sparkles,
  TerminalSquare,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "[YOUR NAME] | B.Tech CSE (AI) Student" },
      {
        name: "description",
        content:
          "Portfolio of [YOUR NAME], a B.Tech Computer Science and Engineering student specializing in Artificial Intelligence.",
      },
      { property: "og:title", content: "[YOUR NAME] | B.Tech CSE (AI) Student" },
      {
        property: "og:description",
        content: "Student portfolio showcasing projects, skills, certifications, and AI-assisted work.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Portfolio,
});

const navItems = [
  ["Home", "home"],
  ["About", "about"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Certifications", "certifications"],
  ["Contact", "contact"],
] as const;

const skills = [
  {
    icon: Code2,
    label: "Programming",
    items: ["Python", "Java", "C"],
  },
  {
    icon: TerminalSquare,
    label: "Computer science",
    items: ["Data Structures & Algorithms", "Object-Oriented Programming", "Linux", "Git & GitHub"],
  },
  {
    icon: BriefcaseBusiness,
    label: "Web development",
    items: ["HTML", "CSS", "JavaScript"],
  },
  {
    icon: BrainCircuit,
    label: "AI & tools",
    items: ["Artificial Intelligence", "AI Tools", "Prompt Engineering", "AI-assisted Development"],
  },
];

const experiences = [
  ["Claude 101", "Certification / learning record"],
  ["Java Fundamentals Certification", "Certification / learning record"],
  ["AI Using Python Workshop", "Workshop / learning record"],
  ["Git/GitHub", "Learning record"],
  ["Prompt Engineering", "Practical experience"],
  ["Web Development Internship", "Experience"],
  ["AI Internship", "Experience"],
  ["Prompt Engineering Internship", "Experience"],
];

function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set());

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => new Set(prev).add(entry.target.id));
          }
        });
      },
      { threshold: 0.12, rootMargin: "-40px 0px -40px 0px" }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const revealClass = (id: string) =>
    `transition-all duration-700 ease-out ${
      visibleSections.has(id) ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
    }`;

  return (
    <div className="portfolio-page dark min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-6 px-5 py-4 sm:px-8 lg:px-10">
          <a href="#home" className="flex min-w-0 items-center gap-3" onClick={closeMenu}>
            <span className="grid h-9 w-9 shrink-0 place-items-center border border-brand/50 bg-brand/10 text-brand">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="truncate font-display text-sm font-semibold tracking-[0.08em]">[YOUR NAME]</span>
          </a>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            {navItems.map(([label, id]) => (
              <a key={id} href={`#${id}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 lg:hidden">
            <Button variant="ghost" size="icon" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-border/70 px-5 py-3 lg:hidden" aria-label="Mobile navigation">
            <div className="mx-auto grid max-w-7xl gap-1 sm:px-3">
              {navItems.map(([label, id]) => (
                <a key={id} href={`#${id}`} onClick={closeMenu} className="px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
                  {label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main>
        <section id="home" data-reveal className="portfolio-grid relative overflow-hidden border-b border-border/60">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:py-40">
            <div className="portfolio-reveal">
              <p className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-brand">
                <span className="h-px w-8 bg-brand" />
                B.Tech CSE (AI) student
              </p>
              <h1 className="max-w-4xl font-display text-5xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-7xl lg:text-8xl">
                Hi, I&apos;m <span className="text-brand">[YOUR NAME]</span>
              </h1>
              <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
                Aspiring Software Engineer <span className="mx-2 text-brand">/</span> AI Tools Enthusiast
              </p>
              <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground">
                I am a Computer Science and Engineering student specializing in Artificial Intelligence, interested in software development, AI tools, web development and building practical projects.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Button asChild size="lg" className="group">
                  <a href="#projects">View my projects <ArrowDownRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:translate-y-1" /></a>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="#contact">Contact me <ArrowUpRight className="ml-2 h-4 w-4" /></a>
                </Button>
              </div>
            </div>

            <div className="portfolio-reveal portfolio-reveal-delay relative hidden min-h-[390px] lg:block">
              <div className="absolute right-0 top-7 h-72 w-72 border border-brand/30" />
              <div className="absolute left-10 top-0 grid h-80 w-80 place-items-center border border-border bg-card/80 p-8 shadow-2xl shadow-background/40">
                <div className="w-full">
                  <div className="mb-14 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-mono">portfolio.txt</span>
                    <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-success" /> available to learn</span>
                  </div>
                  <div className="space-y-4 font-mono text-sm">
                    <p><span className="text-brand">const</span> focus = <span className="text-success">&quot;build&quot;</span>;</p>
                    <p><span className="text-brand">const</span> interests = [</p>
                    <p className="pl-6 text-muted-foreground">&quot;software development&quot;,</p>
                    <p className="pl-6 text-muted-foreground">&quot;artificial intelligence&quot;,</p>
                    <p className="pl-6 text-muted-foreground">&quot;useful digital solutions&quot;</p>
                    <p>];</p>
                  </div>
                  <div className="mt-10 flex items-center gap-3 text-xs text-muted-foreground"><Sparkles className="h-4 w-4 text-brand" /> learning by making</div>
                </div>
              </div>
            </div>
          </div>
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 pb-6 text-xs uppercase tracking-[0.18em] text-muted-foreground sm:px-8 lg:px-10">
            <span className="h-px w-10 bg-border" /> Scroll to explore
          </div>
        </section>

        <section id="about" data-reveal className={`mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-10 lg:py-32 ${revealClass("about")}`}>
          <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24">
            <SectionHeading eyebrow="01 / about" title="Curious by nature. Practical by choice." />
            <div className="max-w-3xl space-y-6 text-lg leading-8 text-muted-foreground">
              <p>I&apos;m a B.Tech Computer Science and Engineering student specializing in Artificial Intelligence at Amrita Vishwa Vidyapeetham.</p>
              <p>I&apos;m developing a strong foundation in programming, software development, AI tools, web development and problem solving. I enjoy understanding how things work, then turning that understanding into something useful.</p>
              <p>I&apos;m continuously learning and gaining practical experience through projects, workshops, certifications and internships.</p>
              <div className="grid gap-4 border-t border-border pt-7 text-sm sm:grid-cols-2">
                <div><span className="block text-foreground">Currently exploring</span><span>AI-assisted development & product thinking</span></div>
                <div><span className="block text-foreground">Based at</span><span>Amrita Vishwa Vidyapeetham</span></div>
              </div>
            </div>
          </div>
        </section>

        <section id="skills" data-reveal className={`scroll-mt-24 border-y border-border/70 bg-card/30 ${revealClass("skills")}`}>
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32">
            <SectionHeading eyebrow="02 / skills" title="Tools I use to turn ideas into work." />
            <div className="mt-14 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
              {skills.map((skill) => (
                <div key={skill.label} className="bg-background p-7 transition-colors hover:bg-accent/50 sm:p-9">
                  <skill.icon className="h-6 w-6 text-brand" />
                  <h3 className="mt-7 font-display text-xl font-semibold">{skill.label}</h3>
                  <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                    {skill.items.map((item) => <li key={item} className="flex items-start gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="projects" data-reveal className={`mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-10 lg:py-32 ${revealClass("projects")}`}>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="03 / selected work" title="Projects built with purpose." />
            <span className="max-w-xs text-sm leading-6 text-muted-foreground">A small selection of academic and personal work. Project links can be added when available.</span>
          </div>
          <div className="mt-14 grid gap-5 lg:grid-cols-2">
            <ProjectCard number="01" title="InternTrack – Intern Navigator" description="An internship-focused web application designed to help students explore and manage internship opportunities. Developed using an AI-assisted website and app development approach." tags={["Web application", "AI-assisted development", "Student tool"]} />
            <ProjectCard number="02" title="IGNITE&apos;26 College Fest Website" description="An interactive college fest website featuring event discovery, schedules, multi-event registration, food-stall ordering, speaker information and gallery sections." tags={["Event platform", "Web development", "Registration"]} />
          </div>
        </section>

        <section id="certifications" data-reveal className={`scroll-mt-24 border-y border-border/70 bg-card/30 ${revealClass("certifications")}`}>
          <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24 lg:px-10 lg:py-32">
            <SectionHeading eyebrow="04 / learning" title="Always adding another layer." />
            <div className="grid border-l border-border">
              {experiences.map(([title, type]) => (
                <div key={title} className="group relative border-b border-border px-6 py-5 transition-colors hover:bg-accent/40 last:border-b-0 sm:px-8">
                  <span className="absolute -left-[5px] top-7 h-2 w-2 rounded-full bg-border transition-colors group-hover:bg-brand" />
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center"><h3 className="font-display font-medium">{title}</h3><span className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{type}</span></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" data-reveal className={`scroll-mt-24 ${revealClass("contact")}`}>
          <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:px-10 lg:py-32">
            <div>
              <SectionHeading eyebrow="05 / contact" title="Let&apos;s connect." />
              <p className="mt-7 max-w-md leading-7 text-muted-foreground">Interested in collaborating, discussing projects, or connecting professionally? Feel free to reach out.</p>
              <div className="mt-9 space-y-4 text-sm">
                <ContactLink icon={Mail} label="Email" value="[YOUR EMAIL]" href="mailto:[YOUR EMAIL]" />
                <ContactLink icon={Linkedin} label="LinkedIn" value="[YOUR LINKEDIN URL]" href="#contact" />
                <ContactLink icon={Github} label="GitHub" value="[YOUR GITHUB URL]" href="#contact" />
              </div>
            </div>
            <form className="border border-border bg-card/50 p-6 sm:p-9" onSubmit={(event) => event.preventDefault()}>
              <div className="grid gap-6 sm:grid-cols-2"><FormField label="Name" placeholder="Your name" /><FormField label="Email" type="email" placeholder="you@example.com" /></div>
              <div className="mt-6"><label htmlFor="message" className="mb-2 block text-sm text-foreground">Message</label><textarea id="message" name="message" rows={6} placeholder="Tell me a little about your idea..." className="w-full resize-none border border-input bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring" /></div>
              <Button type="submit" className="mt-6">Send message <ArrowUpRight className="ml-2 h-4 w-4" /></Button>
              <p className="mt-3 text-xs text-muted-foreground">Connect your preferred email service to receive form submissions.</p>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p>© 2026 [YOUR NAME]</p><p>Built with AI-assisted web development</p><div className="flex gap-3"><a href="#contact" aria-label="LinkedIn" className="transition-colors hover:text-foreground"><Linkedin className="h-4 w-4" /></a><a href="#contact" aria-label="GitHub" className="transition-colors hover:text-foreground"><Github className="h-4 w-4" /></a></div>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <div className="max-w-xl"><p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">{eyebrow}</p><h2 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-[-0.03em] sm:text-5xl">{title}</h2></div>;
}

function ProjectCard({ number, title, description, tags }: { number: string; title: string; description: string; tags: string[] }) {
  return <article className="group border border-border bg-card/40 p-7 transition-colors hover:border-brand/50 sm:p-9"><div className="flex items-start justify-between gap-5"><span className="font-mono text-sm text-brand">{number}</span><ExternalLink className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-brand" /></div><h3 className="mt-20 max-w-md font-display text-2xl font-semibold">{title}</h3><p className="mt-4 max-w-xl leading-7 text-muted-foreground">{description}</p><div className="mt-7 flex flex-wrap gap-2">{tags.map((tag) => <span key={tag} className="border border-border px-3 py-1 text-xs text-muted-foreground">{tag}</span>)}</div><a href="#contact" className="mt-8 inline-flex items-center text-sm font-medium text-foreground transition-colors hover:text-brand">View project <ArrowUpRight className="ml-2 h-4 w-4" /></a></article>;
}

function ContactLink({ icon: Icon, label, value, href }: { icon: typeof Mail; label: string; value: string; href: string }) {
  return <a href={href} className="flex items-center gap-4 text-muted-foreground transition-colors hover:text-foreground"><span className="grid h-9 w-9 place-items-center border border-border text-brand"><Icon className="h-4 w-4" /></span><span><span className="block text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</span><span className="block mt-1">{value}</span></span></a>;
}

function FormField({ label, type = "text", placeholder }: { label: string; type?: string; placeholder: string }) {
  return <label className="block"><span className="mb-2 block text-sm text-foreground">{label}</span><input type={type} name={label.toLowerCase()} placeholder={placeholder} className="w-full border border-input bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring" /></label>;
}
