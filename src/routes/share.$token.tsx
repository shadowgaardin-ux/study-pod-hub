import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, RefreshCw, Save, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StudyNotesBrand } from "@/components/study-notes-brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { editSharedNote, readSharedNote } from "@/lib/note-sharing.functions";
import { sharedEditSchema, shareTokenSchema } from "@/lib/note-sharing";

const sharedNoteOptions = (token: string) => queryOptions({
  queryKey: ["shared-note", token],
  queryFn: () => shareTokenSchema.safeParse(token).success ? readSharedNote({ data: { token } }) : Promise.resolve(null),
  staleTime: 0,
  gcTime: 0,
  retry: false,
});

export const Route = createFileRoute("/share/$token")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(sharedNoteOptions(params.token)),
  head: () => ({ meta: [
    { title: "Shared lecture — Study Notes" },
    { name: "description", content: "Open a lecture explicitly shared by its owner on Study Notes." },
    { property: "og:title", content: "Shared lecture — Study Notes" },
    { property: "og:description", content: "Read a shared lecture and collaborate when its owner allows editing." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow, noarchive" },
    { name: "referrer", content: "no-referrer" },
  ] }),
  errorComponent: ({ reset }) => <main className="mx-auto max-w-xl space-y-4 px-5 py-16"><h1 className="text-xl font-semibold">This note couldn’t load</h1><p className="text-muted-foreground">Check your connection and try again.</p><Button onClick={reset}><RefreshCw className="size-4" /> Try again</Button></main>,
  component: SharedNotePage,
});

function SharedNotePage() {
  const { token } = Route.useParams();
  const { data: note, refetch } = useSuspenseQuery(sharedNoteOptions(token));
  const saveNote = useServerFn(editSharedNote);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [version, setVersion] = useState("");

  useEffect(() => {
    if (editing || !note) return;
    setTitle(note.title); setTranscript(note.transcript ?? ""); setSummary(note.summary ?? ""); setVersion(note.version);
  }, [note, editing]);

  async function save() {
    const parsed = sharedEditSchema.safeParse({ token, title, transcript, summary, version });
    if (!parsed.success) { toast.error("Enter a title and keep your note within the content limits."); return; }
    setSaving(true);
    try {
      await saveNote({ data: parsed.data });
      setEditing(false);
      await refetch();
      toast.success("Changes saved to the original note");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Couldn’t save your changes."); }
    finally { setSaving(false); }
  }

  return <div data-feature="library" className="min-h-dvh bg-background text-foreground">
    <header className="border-b border-border"><div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4"><Link to="/" aria-label="Study Notes home"><StudyNotesBrand /></Link><ThemeToggle /></div></header>
    <main className="mx-auto max-w-3xl space-y-6 px-5 py-8 sm:py-12">
      {!note ? <><h1 className="display text-2xl font-semibold">This sharing link is unavailable</h1><p className="text-muted-foreground">The owner may have replaced or revoked it. Ask them for a new link.</p></> : <>
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="size-4 text-primary" />{note.can_edit ? "Shared with editing allowed" : "Shared view-only"}</p>{note.can_edit && !editing ? <Button variant="outline" onClick={() => setEditing(true)}>Edit note</Button> : null}</div>
        <p className="text-xs text-muted-foreground">{[note.semester, note.course, new Date(note.created_at).toLocaleDateString()].filter(Boolean).join(" · ")}</p>
        {editing ? <div className="space-y-5">
          <div className="space-y-2"><Label htmlFor="shared-title">Title</Label><Input id="shared-title" maxLength={200} value={title} disabled={saving} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="shared-transcript">Lecture notes / transcript</Label><Textarea id="shared-transcript" rows={14} maxLength={200000} value={transcript} disabled={saving} onChange={(e) => setTranscript(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="shared-summary">Summary</Label><Textarea id="shared-summary" rows={5} maxLength={60000} value={summary} disabled={saving} onChange={(e) => setSummary(e.target.value)} /></div>
          <p className="text-sm text-muted-foreground">Your changes update the owner’s original note.</p>
          <div className="flex flex-wrap gap-2"><Button disabled={saving} onClick={() => void save()}>{saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save changes</Button><Button variant="outline" disabled={saving} onClick={() => { setEditing(false); void refetch(); }}>Cancel / reload</Button></div>
        </div> : <>
          <h1 className="display break-words text-2xl font-semibold sm:text-3xl">{note.title}</h1>
          <section className="space-y-3"><h2 className="font-semibold">Lecture notes</h2><p className="whitespace-pre-wrap break-words text-sm leading-7">{note.transcript || "No transcript has been added yet."}</p></section>
          {note.summary ? <section className="space-y-3 border-t border-border pt-6"><h2 className="font-semibold">Summary</h2><p className="whitespace-pre-wrap break-words text-sm leading-7">{note.summary}</p></section> : null}
        </>}
      </>}
    </main>
  </div>;
}