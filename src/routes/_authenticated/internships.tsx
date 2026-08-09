// Internship management: search, filter, sort, add / edit / delete, CSV export.
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useInternships } from "@/hooks/useInternships";
import {
  STATUSES,
  STATUS_META,
  downloadCsv,
  type Internship,
  type Status,
} from "@/lib/internships";
import { InternshipDialog } from "@/components/InternshipDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/internships")({
  head: () => ({
    meta: [
      { title: "My Applications | InternTrack" },
      {
        name: "description",
        content:
          "Add, edit, search, filter and export every internship application you have submitted.",
      },
      { property: "og:title", content: "My Applications | InternTrack" },
      {
        property: "og:description",
        content: "Manage all of your internship applications in one table.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InternshipsPage,
});

type SortKey = "created" | "deadline" | "applied" | "status" | "company";

function InternshipsPage() {
  const { data = [], isLoading, create, update, remove } = useInternships();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [sort, setSort] = useState<SortKey>("created");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Internship | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = data.filter((item) => {
      const matchesStatus = status === "all" || item.status === status;
      const haystack = [item.company, item.role, item.location, ...item.skills]
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!term || haystack.includes(term));
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "company":
          return a.company.localeCompare(b.company);
        case "status":
          return STATUS_META[a.status].step - STATUS_META[b.status].step;
        case "deadline":
          return (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999");
        case "applied":
          return (b.date_applied ?? "").localeCompare(a.date_applied ?? "");
        default:
          return b.created_at.localeCompare(a.created_at);
      }
    });
  }, [data, search, status, sort]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold sm:text-3xl">Applications</h1>
          <p className="text-sm text-muted-foreground">{data.length} internship(s) tracked.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" onClick={() => downloadCsv(rows)} disabled={!rows.length}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add</span>
          </Button>
        </div>
      </header>

      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search company, role, skill…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v as Status | "all")}>
            <SelectTrigger className="sm:w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_META[s].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="sm:w-48">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="created">Newest added</SelectItem>
              <SelectItem value="applied">Date applied</SelectItem>
              <SelectItem value="deadline">Deadline (soonest)</SelectItem>
              <SelectItem value="status">Status stage</SelectItem>
              <SelectItem value="company">Company A–Z</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Applied</TableHead>
                  <TableHead className="hidden lg:table-cell">Deadline</TableHead>
                  <TableHead className="hidden xl:table-cell">Stipend</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                      Loading…
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                      No applications yet — add your first one.
                    </TableCell>
                  </TableRow>
                )}
                {rows.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <span className="max-w-40 truncate">{item.company}</span>
                        {item.application_link && (
                          <a
                            href={item.application_link}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${item.company} application link`}
                            className="text-muted-foreground hover:text-primary"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-40 truncate">{item.role}</TableCell>
                    <TableCell className="hidden md:table-cell">{item.location || "—"}</TableCell>
                    <TableCell>
                      <Badge className={STATUS_META[item.status].badge}>
                        {STATUS_META[item.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {item.date_applied || "—"}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{item.deadline || "—"}</TableCell>
                    <TableCell className="hidden xl:table-cell">{item.stipend || "—"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit"
                          onClick={() => {
                            setEditing(item);
                            setDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete"
                          onClick={() => setDeleteId(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <InternshipDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editing}
        onSubmit={async (values) => {
          if (editing) await update.mutateAsync({ id: editing.id, input: values });
          else await create.mutateAsync(values);
        }}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this application?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the entry from your tracker.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) remove.mutate(deleteId);
                setDeleteId(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
