import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  BrainCircuit,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Code2,
  Compass,
  FileText,
  Flame,
  Github,
  GraduationCap,
  LayoutDashboard,
  Linkedin,
  Menu,
  MessageCircle,
  MoveUpRight,
  Play,
  Search,
  Send,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillForge AI | Turn Curiosity Into Career-Ready Skills" },
      {
        name: "description",
        content:
          "SkillForge AI helps students learn practical skills, build projects, and prepare for internships and early-career opportunities.",
      },
      { property: "og:title", content: "SkillForge AI | Career-ready learning for students" },
      {
        property: "og:description",
        content: "Learn with direction, build with confidence, and make your next career move with SkillForge AI.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SkillForge,
});

const navItems = [
  ["How it works", "how-it-works"],
  ["Roadmaps", "roadmaps"],
  ["Project Lab", "project-lab"],
  ["Career hub", "career"],
  ["Resources", "learning-hub"],
] as const;

const trendingSkills = ["Python", "React", "Data Analytics", "Prompt Engineering", "Git & GitHub"];

const roadmaps = {
  "Python Developer": {
    description: "Build useful automation, backend services, and data-powered tools.",
    steps: ["Python", "SQL", "APIs", "Git", "Projects"],
    current: 2,
    icon: Code2,
  },
  "AI Beginner": {
    description: "Move from Python foundations to your first practical AI project.",
    steps: ["Python", "NumPy", "Pandas", "Machine Learning", "AI Projects"],
    current: 1,
    icon: BrainCircuit,
  },
  "Web Developer": {
    description: "Create polished interfaces and ship complete web experiences.",
    steps: ["HTML", "CSS", "JavaScript", "React", "Deployment"],
    current: 3,
    icon: LayoutDashboard,
  },
  "Data Analyst": {
    description: "Turn messy data into clear decisions, stories, and dashboards.",
    steps: ["Excel", "SQL", "Python", "Pandas", "Visualization"],
    current: 2,
    icon: BarChart3,
  },
} as const;

type RoadmapName = keyof typeof roadmaps;

const projects = [
  { title: "Expense Tracker", level: "Beginner", time: "1–2 weeks", tech: ["HTML", "CSS", "JavaScript"], skills: "Forms, state, local storage", icon: BarChart3 },
  { title: "Weather Dashboard", level: "Beginner", time: "1 week", tech: ["JavaScript", "APIs", "CSS"], skills: "API calls, async UI, responsive design", icon: Compass },
  { title: "Internship Finder", level: "Intermediate", time: "2–3 weeks", tech: ["React", "SQL", "APIs"], skills: "Search, filters, data modeling", icon: BriefcaseBusiness },
  { title: "AI Study Assistant", level: "Intermediate", time: "2–4 weeks", tech: ["Python", "AI", "React"], skills: "Prompting, chat UX, personalization", icon: Bot },
  { title: "Price Tracker", level: "Advanced", time: "3–4 weeks", tech: ["Python", "APIs", "Database"], skills: "Automation, alerts, scheduling", icon: Target },
  { title: "Student Management System", level: "Advanced", time: "4–6 weeks", tech: ["React", "Backend", "SQL"], skills: "Auth, CRUD, dashboards", icon: GraduationCap },
] as const;

const resources = [
  { title: "Python for Practical Builders", type: "Course", skill: "Python", level: "Beginner", meta: "8 lessons · 2h 40m" },
  { title: "Build Your First API", type: "Tutorial", skill: "Web development", level: "Intermediate", meta: "Hands-on · 45 min" },
  { title: "SQL Practice: Find the Signal", type: "Practice", skill: "Data", level: "Intermediate", meta: "12 questions" },
  { title: "Portfolio Projects That Get Noticed", type: "Notes", skill: "Career", level: "All levels", meta: "Reading · 8 min" },
  { title: "Git & GitHub Challenge", type: "Challenge", skill: "Git", level: "Beginner", meta: "5 checkpoints" },
  { title: "AI Product Ideas for Students", type: "Project idea", skill: "AI", level: "Advanced", meta: "6 concepts" },
] as const;

const achievements = [
  ["First course completed", "Start strong", GraduationCap, true],
  ["7-day learning streak", "Consistency compounds", Flame, true],
  ["First project built", "Make it real", Code2, false],
  ["Quiz master", "Learn by testing", Trophy, false],
  ["GitHub builder", "Show your work", Github, false],
  ["Career ready", "Take the next step", Award, false],
] as const;

function SkillForge() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeRoadmap, setActiveRoadmap] = useState<RoadmapName>("AI Beginner");
  const [projectFilter, setProjectFilter] = useState("All");
  const [resourceQuery, setResourceQuery] = useState("");
  const [resourceFilter, setResourceFilter] = useState("All");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([
    { from: "assistant", text: "Hi! I’m ForgeAI. What are you learning today?" },
    { from: "user", text: "Explain APIs like I’m just getting started." },
    { from: "assistant", text: "Think of an API as a friendly counter between two apps. You ask for something in a known format, and it brings back exactly what you need. Want a tiny project to practice?" },
  ]);
  const [careerTasks, setCareerTasks] = useState([true, true, false, false]);

  const filteredProjects = useMemo(
    () => projectFilter === "All" ? projects : projects.filter((project) => project.level === projectFilter),
    [projectFilter],
  );
  const filteredResources = useMemo(() => {
    const query = resourceQuery.toLowerCase().trim();
    return resources.filter((resource) => {
      const matchesQuery = !query || `${resource.title} ${resource.skill} ${resource.type}`.toLowerCase().includes(query);
      const matchesFilter = resourceFilter === "All" || resource.type === resourceFilter;
      return matchesQuery && matchesFilter;
    });
  }, [resourceFilter, resourceQuery]);

  const closeMenu = () => setMenuOpen(false);
  const scrollTo = (id: string) => {
    closeMenu();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const submitChat = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = chatInput.trim();
    if (!prompt) return;
    setMessages((current) => [
      ...current,
      { from: "user", text: prompt },
      { from: "assistant", text: "Here’s a simple way to approach it: start with one small concept, explain it in your own words, then build a tiny example. I’ve added a practice idea to your learning queue." },
    ]);
    setChatInput("");
  };

  const submitContact = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.success("Thanks for reaching out — your message is ready to send.");
    event.currentTarget.reset();
  };

  return (
    <div className="skillforge-page dark min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-10">
          <a href="#top" onClick={closeMenu} className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center bg-brand text-brand-foreground shadow-lg shadow-brand/10"><Zap className="h-5 w-5" /></span>
            <span className="font-display text-base font-semibold tracking-tight">SkillForge<span className="text-brand"> AI</span></span>
          </a>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {navItems.map(([label, id]) => <a key={id} href={`#${id}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{label}</a>)}
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="hidden text-sm sm:inline-flex" onClick={() => scrollTo("forge-ai")}>Try ForgeAI</Button>
            <Button size="sm" className="hidden sm:inline-flex" onClick={() => scrollTo("roadmaps")}>Start learning <ArrowRight /></Button>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X /> : <Menu />}</Button>
          </div>
        </div>
        {menuOpen && <nav className="border-t border-border/70 px-5 py-3 lg:hidden" aria-label="Mobile navigation"><div className="grid gap-1">{navItems.map(([label, id]) => <a key={id} href={`#${id}`} onClick={closeMenu} className="px-3 py-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">{label}</a>)}<button type="button" onClick={() => scrollTo("forge-ai")} className="px-3 py-3 text-left text-sm text-brand">Try ForgeAI <ArrowRight className="ml-1 inline h-4 w-4" /></button></div></nav>}
      </header>

      <main id="top">
        <section className="forge-grid relative border-b border-border/70">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_0.9fr] lg:px-10 lg:py-32">
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 border border-brand/35 bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand"><Sparkles className="h-3.5 w-3.5" /> The student growth workspace</div>
              <h1 className="max-w-3xl font-display text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-7xl lg:text-[5.6rem]">Turn curiosity into <span className="text-brand">career-ready skills.</span></h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">SkillForge AI gives you a clearer path to learn practical skills, practice with purpose, build proof of work, and prepare for what comes next.</p>
              <div className="mt-9 flex flex-wrap gap-3"><Button size="lg" onClick={() => scrollTo("roadmaps")}>Start learning <ArrowRight /></Button><Button size="lg" variant="outline" onClick={() => scrollTo("trending")}>Explore skills <ChevronRight /></Button></div>
              <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-muted-foreground"><span className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> Learn at your pace</span><span className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> Build real projects</span><span className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> Prepare with confidence</span></div>
            </div>
            <ProductPreview />
          </div>
        </section>

        <section id="trending" className="border-b border-border/70 bg-card/20">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-4 px-5 py-6 sm:px-8 lg:px-10"><span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"><Flame className="h-4 w-4 text-brand" /> Trending skills</span>{trendingSkills.map((skill) => <button key={skill} type="button" onClick={() => { setResourceQuery(skill); scrollTo("learning-hub"); }} className="text-sm text-foreground/80 transition-colors hover:text-brand">{skill}</button>)}</div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-10 lg:py-32">
          <SectionIntro eyebrow="A better way to grow" title="One workspace for your next chapter." description="Stop collecting tabs and start building momentum. SkillForge brings learning, practice, projects, and career preparation into one focused loop." />
          <div className="mt-14 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-4">{[
            ["01", "Find your direction", "Choose a roadmap that matches where you want to go.", Compass],
            ["02", "Learn the essentials", "Short lessons and practice keep the next step clear.", BookOpen],
            ["03", "Build proof of work", "Turn concepts into projects you can explain and share.", Code2],
            ["04", "Get career ready", "Use practical checklists to show up with confidence.", Target],
          ].map((item) => { const [number, title, description, Icon] = item as [string, string, string, LucideIcon]; return <div key={number} className="bg-background p-7 transition-colors hover:bg-accent/40 sm:p-8"><span className="font-mono text-xs text-brand">{number}</span><Icon className="mt-12 h-6 w-6 text-brand" /><h3 className="mt-6 font-display text-xl font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p></div>; })}</div>
        </section>

        <section id="roadmaps" className="scroll-mt-24 border-y border-border/70 bg-card/25">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32"><SectionIntro eyebrow="Skill roadmaps" title="Know what to learn next." description="Pick a direction and follow a practical sequence. You can change your path whenever your curiosity takes you somewhere new." />
            <div className="mt-14 grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
              <div className="grid gap-2 self-start">{(Object.keys(roadmaps) as RoadmapName[]).map((name) => { const Icon = roadmaps[name].icon; return <Button key={name} variant={activeRoadmap === name ? "secondary" : "ghost"} className="h-auto justify-start gap-3 px-4 py-4 text-left" onClick={() => setActiveRoadmap(name)}><Icon className="text-brand" /><span className="flex-1"><span className="block font-medium">{name}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">{roadmaps[name].steps.length} milestones</span></span>{activeRoadmap === name && <ChevronRight className="text-brand" />}</Button>; })}</div>
              <div className="border border-border bg-background p-6 sm:p-9"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Your suggested path</p><h3 className="mt-3 font-display text-3xl font-semibold">{activeRoadmap}</h3><p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{roadmaps[activeRoadmap].description}</p></div><span className="inline-flex items-center gap-2 self-start border border-success/30 bg-success/10 px-3 py-1.5 text-xs text-success"><Check className="h-3.5 w-3.5" /> 2 of 5 complete</span></div><div className="mt-12 grid grid-cols-5 gap-2 sm:gap-4">{roadmaps[activeRoadmap].steps.map((step, index) => <div key={step} className="relative"><div className={`grid aspect-square place-items-center border text-center text-xs font-medium ${index < roadmaps[activeRoadmap].current ? "border-success bg-success/10 text-success" : index === roadmaps[activeRoadmap].current ? "border-brand bg-brand/10 text-brand" : "border-border bg-card text-muted-foreground"}`}>{index < roadmaps[activeRoadmap].current ? <Check className="h-4 w-4" /> : <span>{String(index + 1).padStart(2, "0")}</span>}</div><p className="mt-3 text-center text-[11px] leading-4 text-muted-foreground">{step}</p>{index < roadmaps[activeRoadmap].steps.length - 1 && <span className="absolute left-[calc(100%+2px)] top-1/2 hidden h-px w-[calc(100%-4px)] bg-border sm:block" />}</div>)}</div><Button className="mt-10" onClick={() => scrollTo("forge-ai")}>Open with ForgeAI <ArrowRight /></Button></div>
            </div>
          </div>
        </section>

        <section id="forge-ai" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-10 lg:py-32"><div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center"><div><span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand"><Bot className="h-4 w-4" /> ForgeAI</span><h2 className="mt-5 font-display text-4xl font-semibold leading-tight sm:text-5xl">A study partner that meets you where you are.</h2><p className="mt-6 max-w-md text-lg leading-8 text-muted-foreground">Ask questions, simplify tricky ideas, create a study summary, or get a practice quiz. Start with a prompt and let your curiosity lead.</p><div className="mt-8 flex flex-wrap gap-2">{["Explain a topic", "Make a quiz", "Summarize my notes"].map((prompt) => <Button key={prompt} variant="outline" size="sm" onClick={() => setChatInput(prompt)}>{prompt}</Button>)}</div></div><div className="border border-border bg-card/70 shadow-2xl shadow-background/30"><div className="flex items-center justify-between border-b border-border px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center bg-brand/15 text-brand"><Bot className="h-5 w-5" /></span><span><span className="block text-sm font-semibold">ForgeAI</span><span className="flex items-center gap-1 text-xs text-success"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Ready to help</span></span></div><Button variant="ghost" size="icon" aria-label="Help"><CircleHelp /></Button></div><div className="grid max-h-[360px] gap-4 overflow-y-auto p-5">{messages.map((message, index) => <div key={`${message.from}-${index}`} className={`flex gap-3 ${message.from === "user" ? "justify-end" : ""}`}><div className={`max-w-[82%] px-4 py-3 text-sm leading-6 ${message.from === "user" ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground"}`}>{message.text}</div></div>)}</div><form onSubmit={submitChat} className="flex gap-2 border-t border-border p-4"><input aria-label="Ask ForgeAI" value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask ForgeAI anything you’re learning..." className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground" /><Button type="submit" size="icon" aria-label="Send message"><Send /></Button></form></div></div></section>

        <section id="project-lab" className="scroll-mt-24 border-y border-border/70 bg-card/25"><div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32"><div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end"><SectionIntro eyebrow="Project Lab" title="Learn by making something real." description="Pick a challenge that stretches you just enough. Every project is a chance to practice, explain, and share what you can do." /><div className="flex shrink-0 gap-2">{["All", "Beginner", "Intermediate", "Advanced"].map((filter) => <Button key={filter} size="sm" variant={projectFilter === filter ? "secondary" : "outline"} onClick={() => setProjectFilter(filter)}>{filter}</Button>)}</div></div><div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{filteredProjects.map((project) => <article key={project.title} className="group flex flex-col border border-border bg-background p-6 transition-colors hover:border-brand/50"><div className="flex items-start justify-between"><span className="grid h-10 w-10 place-items-center bg-brand/10 text-brand"><project.icon className="h-5 w-5" /></span><span className="border border-border px-2 py-1 text-[11px] text-muted-foreground">{project.level}</span></div><h3 className="mt-8 font-display text-xl font-semibold">{project.title}</h3><p className="mt-3 text-sm text-muted-foreground">Build a focused project while practicing {project.skills.toLowerCase()}.</p><div className="mt-5 flex flex-wrap gap-2">{project.tech.map((tech) => <span key={tech} className="bg-muted px-2 py-1 text-[11px] text-muted-foreground">{tech}</span>)}</div><div className="mt-auto flex items-center justify-between border-t border-border pt-5"><span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5" /> {project.time}</span><Button variant="link" className="h-auto p-0" onClick={() => { toast.success(`${project.title} added to your project queue.`); scrollTo("dashboard"); }}>Build this <MoveUpRight /></Button></div></article>)}</div></div></section>

        <section id="dashboard" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-10 lg:py-32"><SectionIntro eyebrow="Your student dashboard" title="See your momentum at a glance." description="A simple snapshot that makes progress visible, so you can celebrate the wins and choose your next move." /><div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Learning streak", "6 days", "Keep it going", Flame], ["Skills completed", "08", "+2 this month", Check], ["Projects completed", "03", "1 in progress", Code2], ["Career readiness", "68%", "+12% this month", Target]].map((item) => { const [label, value, note, Icon] = item as [string, string, string, LucideIcon]; return <div key={label} className="border border-border bg-card/55 p-6"><div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{label}</span><Icon className="h-4 w-4 text-brand" /></div><p className="mt-6 font-display text-3xl font-semibold">{value}</p><p className="mt-1 text-xs text-success">{note}</p></div>; })}</div><div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]"><div className="border border-border bg-card/55 p-6 sm:p-8"><div className="flex items-center justify-between"><div><h3 className="font-display text-xl font-semibold">Weekly learning rhythm</h3><p className="mt-1 text-sm text-muted-foreground">Minutes spent learning this week</p></div><span className="text-sm font-medium text-brand">4h 20m</span></div><div className="mt-10 flex h-44 items-end justify-between gap-3">{[["M", 42], ["T", 68], ["W", 54], ["T", 86], ["F", 62], ["S", 94], ["S", 38]].map((item, index) => { const [day, height] = item as [string, number]; return <div key={`${day}-${index}`} className="flex h-full flex-1 flex-col items-center justify-end gap-3"><div className="w-full bg-primary/20" style={{ height: `${height}%` }}><div className="h-full w-full origin-bottom scale-y-0 bg-primary transition-transform duration-700 hover:scale-y-100" /></div><span className="text-xs text-muted-foreground">{day}</span></div>; })}</div></div><div className="border border-border bg-card/55 p-6 sm:p-8"><div className="flex items-center justify-between"><div><h3 className="font-display text-xl font-semibold">Next up</h3><p className="mt-1 text-sm text-muted-foreground">Keep your path moving</p></div><Bell className="h-5 w-5 text-brand" /></div><div className="mt-8 space-y-5">{[["Complete NumPy basics", "AI Beginner", 72], ["Ship weather dashboard", "Project Lab", 38], ["Update GitHub README", "Career hub", 20]].map((item) => { const [title, context, progress] = item as [string, string, number]; return <div key={title}><div className="flex items-center justify-between gap-4 text-sm"><span>{title}</span><span className="text-xs text-muted-foreground">{context}</span></div><div className="mt-2 h-1.5 bg-muted"><div className="h-full bg-brand" style={{ width: `${progress}%` }} /></div></div>; })}</div></div></div></section>

        <section id="career" className="scroll-mt-24 border-y border-border/70 bg-card/25"><div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32"><SectionIntro eyebrow="Career readiness hub" title="Make your next opportunity easier to reach." description="Small, focused actions add up to a stronger application. Use the hub to turn your learning into a story others can understand." /><div className="mt-14 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]"><div className="border border-border bg-background p-7 sm:p-9"><div className="flex items-start justify-between"><div><span className="text-sm text-muted-foreground">Career readiness score</span><p className="mt-4 font-display text-6xl font-semibold text-brand">68<span className="text-2xl text-muted-foreground">/100</span></p></div><span className="grid h-11 w-11 place-items-center bg-brand/10 text-brand"><Target /></span></div><div className="mt-8 h-2 bg-muted"><div className="h-full bg-brand" style={{ width: "68%" }} /></div><p className="mt-4 text-sm leading-6 text-muted-foreground">You’re building a strong base. Finish two more actions to reach the next milestone.</p><Button className="mt-7" onClick={() => toast.success("Your career checklist is up to date.")}>Review my plan <ArrowRight /></Button></div><div className="grid gap-3 sm:grid-cols-2">{[["Resume builder", "Turn projects into clear resume bullets", FileText], ["Interview practice", "Practice explaining your thinking", MessageCircle], ["Internship preparation", "Plan your search with intention", BriefcaseBusiness], ["Profile checklist", "Make your GitHub and LinkedIn work for you", Linkedin]].map((item) => { const [title, description, Icon] = item as [string, string, LucideIcon]; return <div key={title} className="border border-border bg-background p-6"><Icon className="h-5 w-5 text-brand" /><h3 className="mt-8 font-display font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p><button type="button" className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-brand" onClick={() => toast.info(`${title} is ready for your next session.`)}>Open tool <ArrowRight className="h-3.5 w-3.5" /></button></div>)}</div></div><div className="mt-4 border border-border bg-background p-7 sm:p-9"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h3 className="font-display text-xl font-semibold">Your readiness checklist</h3><p className="mt-1 text-sm text-muted-foreground">Complete the basics, then make them unmistakably yours.</p></div><span className="text-sm text-brand">{careerTasks.filter(Boolean).length}/4 complete</span></div><div className="mt-7 grid gap-2 sm:grid-cols-2">{["Add two projects to your resume", "Write a clear GitHub profile README", "Practice five technical questions", "Prepare a 60-second introduction"].map((task, index) => <button type="button" key={task} onClick={() => setCareerTasks((current) => current.map((done, taskIndex) => taskIndex === index ? !done : done))} className="flex items-center gap-3 border border-border px-4 py-4 text-left text-sm transition-colors hover:border-brand/50"><span className={`grid h-5 w-5 shrink-0 place-items-center border ${careerTasks[index] ? "border-success bg-success text-success-foreground" : "border-border"}`}>{careerTasks[index] && <Check className="h-3 w-3" />}</span>{task}</button>)}</div></div></div></section>

        <section id="achievements" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-10 lg:py-32"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><SectionIntro eyebrow="Achievements" title="Celebrate the work behind the work." description="Progress is more motivating when you can see it. Unlock badges as you learn, build, and prepare." /><span className="flex items-center gap-2 text-sm text-muted-foreground"><Trophy className="h-4 w-4 text-brand" /> 2 badges unlocked</span></div><div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{achievements.map(([title, subtitle, Icon, unlocked]: [string, string, LucideIcon, boolean]) => <div key={title} className={`flex items-center gap-4 border p-5 ${unlocked ? "border-brand/40 bg-brand/5" : "border-border bg-card/30 opacity-60"}`}><span className={`grid h-12 w-12 shrink-0 place-items-center ${unlocked ? "bg-brand/15 text-brand" : "bg-muted text-muted-foreground"}`}><Icon className="h-5 w-5" /></span><span><span className="block text-sm font-medium">{title}</span><span className="mt-1 block text-xs text-muted-foreground">{subtitle}</span></span>{unlocked && <Check className="ml-auto h-4 w-4 text-success" />}</div>)}</div></section>

        <section id="learning-hub" className="scroll-mt-24 border-y border-border/70 bg-card/25"><div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32"><div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end"><SectionIntro eyebrow="Learning hub" title="Find the right thing to practice." description="Search a growing shelf of courses, tutorials, notes, practice questions, challenges, and project ideas." /><div className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-xl"><label className="flex min-w-0 flex-1 items-center gap-2 border border-input bg-background px-3"><Search className="h-4 w-4 text-muted-foreground" /><input aria-label="Search learning resources" value={resourceQuery} onChange={(event) => setResourceQuery(event.target.value)} placeholder="Search resources" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground" /></label><select aria-label="Filter resources" value={resourceFilter} onChange={(event) => setResourceFilter(event.target.value)} className="border border-input bg-background px-3 py-3 text-sm text-foreground outline-none"><option>All</option><option>Course</option><option>Tutorial</option><option>Practice</option><option>Notes</option><option>Challenge</option><option>Project idea</option></select></div></div><div className="mt-14 border-t border-border">{filteredResources.map((resource) => <div key={resource.title} className="grid gap-3 border-b border-border py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-8"><div><div className="flex flex-wrap items-center gap-3"><h3 className="font-display font-medium">{resource.title}</h3><span className="border border-brand/30 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-brand">{resource.type}</span></div><p className="mt-2 text-sm text-muted-foreground">{resource.skill} · {resource.level}</p></div><span className="text-xs text-muted-foreground">{resource.meta}</span><Button variant="ghost" size="sm" className="justify-self-start sm:justify-self-end" onClick={() => toast.success(`${resource.title} added to your learning queue.`)}>Open <ArrowRight /></Button></div>)}{filteredResources.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No resources match that search yet.</p>}</div></div></section>

        <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-10 lg:py-32"><div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24"><SectionIntro eyebrow="About SkillForge" title="A clearer path from learning to opportunity." description="SkillForge AI is designed around a simple problem: students have more resources than ever, but less clarity about what to learn, what to build, and how to show their progress." /><div className="grid gap-7 sm:grid-cols-2"><div><Users className="h-5 w-5 text-brand" /><h3 className="mt-5 font-display text-xl font-semibold">Our mission</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Make practical career development feel approachable, personal, and possible for every student.</p></div><div><Sparkles className="h-5 w-5 text-brand" /><h3 className="mt-5 font-display text-xl font-semibold">Our vision</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">A generation of learners who build with confidence because they always know their next step.</p></div><div className="border-t border-border pt-7 sm:col-span-2"><p className="max-w-2xl text-lg leading-8 text-muted-foreground">Personalized learning is not about doing more. It is about making the right next action visible — then giving you the support to follow through.</p></div></div></div></section>

        <section id="contact" className="scroll-mt-24 border-t border-border/70 bg-card/25"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-10 lg:py-32"><div><SectionIntro eyebrow="Contact" title="Have an idea for SkillForge?" description="Tell us what would make your learning journey more useful. We’re building for students, with students." /><div className="mt-9 space-y-4 text-sm text-muted-foreground"><p className="flex items-center gap-3"><MessageCircle className="h-4 w-4 text-brand" /> Questions, feedback, or partnerships</p><p className="flex items-center gap-3"><Clock3 className="h-4 w-4 text-brand" /> Built for the next generation of learners</p></div></div><form onSubmit={submitContact} className="border border-border bg-background p-6 sm:p-9"><div className="grid gap-5 sm:grid-cols-2"><Field label="Name" placeholder="Your name" /><Field label="Email" type="email" placeholder="you@example.com" /></div><Field label="Subject" placeholder="How can we help?" /><label className="mt-5 block"><span className="mb-2 block text-sm">Message</span><textarea required name="message" rows={5} placeholder="Tell us a little more..." className="w-full resize-none border border-input bg-card px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring" /></label><Button type="submit" className="mt-6">Send message <Send /></Button></form></div></section>
      </main>

      <footer className="border-t border-border/70"><div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10"><a href="#top" className="flex items-center gap-2 font-display font-semibold text-foreground"><span className="grid h-7 w-7 place-items-center bg-brand text-brand-foreground"><Zap className="h-4 w-4" /></span>SkillForge AI</a><p>Turn curiosity into career-ready skills.</p><div className="flex items-center gap-3"><a href="#contact" aria-label="SkillForge on LinkedIn" className="transition-colors hover:text-foreground"><Linkedin className="h-4 w-4" /></a><a href="#contact" aria-label="SkillForge on GitHub" className="transition-colors hover:text-foreground"><Github className="h-4 w-4" /></a></div></div></footer>
    </div>
  );
}

function ProductPreview() {
  return <div className="relative mx-auto w-full max-w-[520px] lg:ml-auto"><div className="absolute -inset-5 border border-brand/15" /><div className="relative border border-border bg-card shadow-2xl shadow-background/40"><div className="flex items-center justify-between border-b border-border px-4 py-3"><span className="flex items-center gap-2 text-xs font-medium"><span className="h-2 w-2 rounded-full bg-success" /> skillforge.ai</span><span className="text-[10px] text-muted-foreground">Student workspace</span></div><div className="grid grid-cols-[72px_1fr] sm:grid-cols-[112px_1fr]"><div className="hidden border-r border-border p-3 sm:block"><div className="flex items-center gap-2 text-xs font-semibold"><span className="grid h-6 w-6 place-items-center bg-brand text-brand-foreground"><Zap className="h-3 w-3" /></span>Forge</div><div className="mt-9 space-y-4 text-[10px] text-muted-foreground"><span className="flex items-center gap-2 text-foreground"><LayoutDashboard className="h-3.5 w-3.5" />Overview</span><span className="flex items-center gap-2"><BookOpen className="h-3.5 w-3.5" />Learning</span><span className="flex items-center gap-2"><Code2 className="h-3.5 w-3.5" />Projects</span><span className="flex items-center gap-2"><Target className="h-3.5 w-3.5" />Career</span></div></div><div className="p-4 sm:p-6"><div className="flex items-start justify-between"><div><p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Good morning</p><h3 className="mt-2 font-display text-lg font-semibold sm:text-2xl">Keep your momentum.</h3></div><span className="grid h-8 w-8 place-items-center border border-brand/30 bg-brand/10 text-brand"><Bell className="h-4 w-4" /></span></div><div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3"><MiniStat label="Streak" value="6 days" icon={Flame} /><MiniStat label="Skills" value="08" icon={Check} /><MiniStat label="Score" value="68%" icon={Target} /></div><div className="mt-3 border border-border bg-background p-4"><div className="flex items-center justify-between"><span className="text-xs font-medium">AI Beginner roadmap</span><span className="text-[10px] text-brand">40%</span></div><div className="mt-3 h-1.5 bg-muted"><div className="h-full w-2/5 bg-brand" /></div><div className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground"><span>NumPy foundations</span><span className="flex items-center gap-1 text-success"><Check className="h-3 w-3" /> On track</span></div></div><div className="mt-3 grid grid-cols-2 gap-2"><div className="border border-border bg-background p-3"><div className="flex items-center gap-2 text-[10px] text-muted-foreground"><Bot className="h-3.5 w-3.5 text-brand" /> ForgeAI</div><p className="mt-3 text-xs leading-5">Explain gradient descent simply</p></div><div className="border border-border bg-background p-3"><div className="flex items-center gap-2 text-[10px] text-muted-foreground"><Code2 className="h-3.5 w-3.5 text-brand" /> Project Lab</div><p className="mt-3 text-xs leading-5">Weather dashboard <span className="text-brand">→</span></p></div></div></div></div></div></div>;
}

function MiniStat({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Flame }) {
  return <div className="border border-border bg-background p-3"><Icon className="h-3.5 w-3.5 text-brand" /><p className="mt-3 font-display text-lg font-semibold">{value}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{label}</p></div>;
}

function SectionIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow}</p><h2 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-5xl">{title}</h2><p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{description}</p></div>;
}

function Field({ label, placeholder, type = "text" }: { label: string; placeholder: string; type?: string }) {
  return <label className="block"><span className="mb-2 block text-sm">{label}</span><input required type={type} name={label.toLowerCase()} placeholder={placeholder} className="w-full border border-input bg-card px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring" /></label>;
}