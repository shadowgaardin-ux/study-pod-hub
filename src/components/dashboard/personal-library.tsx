import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, CalendarDays, ChevronRight, FileAudio, FileText, FolderOpen, Mic, Search, Share2, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { AskMyNotes } from "@/components/notes/ask-my-notes";
import { NoteExportMenu } from "@/components/notes/note-export-menu";
import { NoteViewer } from "@/components/notes/note-viewer";
import { StudyPractice } from "@/components/notes/study-practice";
import { StudyMascot } from "@/components/study-mascot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { groupNotesBySemester, organizationSuggestions } from "@/lib/course-organization";
import { usePersonalNotes, type LibraryNote } from "@/lib/library";
import type { PodWithCount } from "@/lib/queries";
import { planFor } from "@/lib/tiers";

export function PersonalLibrary({ userId, pods }: { userId: string | undefined; pods: PodWithCount[] | undefined }) {
  const notes = usePersonalNotes(userId);
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const plan = planFor(profile?.tier);
  const [sharing, setSharing] = useState<LibraryNote | null>(null);
  const [podId, setPodId] = useState("");
  const [busy, setBusy] = useState(false);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const viewing = notes.data?.find((note) => note.id === viewingId) ?? null;
  const favoriteKey = `study-notes:library-favorites:${userId ?? "guest"}`;

  useEffect(() => {
    try { setFavorites(JSON.parse(window.localStorage.getItem(favoriteKey) ?? "[]") as string[]); } catch { setFavorites([]); }
  }, [favoriteKey]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (notes.data ?? []).filter((note) => !term || [note.title, note.course, note.semester, note.transcript, note.summary].some((value) => value?.toLowerCase().includes(term)));
  }, [notes.data, query]);
  const pinned = filtered.filter((note) => favorites.includes(note.id));
  const organized = filtered.filter((note) => note.semester || note.course);
  const unorganized = filtered.filter((note) => !note.semester && !note.course);
  const groups = groupNotesBySemester(organized);
  const semesters = organizationSuggestions(notes.data ?? [], "semester");
  const courses = organizationSuggestions(notes.data ?? [], "course");

  function toggleFavorite(note: LibraryNote) {
    const next = favorites.includes(note.id) ? favorites.filter((id) => id !== note.id) : [...favorites, note.id];
    setFavorites(next);
    try { window.localStorage.setItem(favoriteKey, JSON.stringify(next)); } catch { /* device storage is optional */ }
  }

  async function remove(note: LibraryNote) {
    if (!window.confirm(`Delete “${note.title}”? This cannot be undone.`)) return;
    const { error } = await supabase.from("notes").delete().eq("id", note.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Lecture deleted");
    await queryClient.invalidateQueries();
  }

  async function share() {
    if (!sharing || !podId) return;
    setBusy(true);
    const { error } = await supabase.from("notes").update({ pod_id: podId }).eq("id", sharing.id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Shared to your pod"); setSharing(null); setPodId("");
    await queryClient.invalidateQueries();
  }

  function renderNote(note: LibraryNote) {
    const favorite = favorites.includes(note.id);
    return (
      <article key={note.id} className="soft-surface group relative flex flex-col gap-3 rounded-2xl bg-card/65 p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-card hover:shadow-lift sm:flex-row sm:items-center">
        <Button variant="ghost" size="icon" aria-label={favorite ? `Unpin ${note.title}` : `Pin ${note.title}`} onClick={() => toggleFavorite(note)} className={favorite ? "absolute z-10 text-brand-amber sm:relative" : "absolute z-10 text-muted-foreground sm:relative"}><Star className={favorite ? "size-4 fill-current" : "size-4"} /></Button>
        <Button variant="ghost" type="button" onClick={() => setViewingId(note.id)} className="h-auto min-w-0 flex-1 justify-start gap-3 rounded-xl py-1 pl-9 text-left sm:pl-0">
          <span className="icon-chip size-11">{note.audio_url ? <FileAudio className="size-5" /> : <FileText className="size-5" />}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{note.title}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{note.semester ?? "Unorganized"} <ChevronRight className="inline size-3" /> {note.course ?? "No course"} <ChevronRight className="inline size-3" /> {new Date(note.created_at).toLocaleDateString()}</span></span>
        </Button>
        <div className="flex flex-wrap items-center justify-end gap-1.5 pl-12 sm:pl-0">
          <Button size="sm" variant="secondary" onClick={() => setViewingId(note.id)}>Open</Button>
          <NoteExportMenu notes={[note]} title={note.title} allowPdf={plan.exports.includes("pdf")} />
          <Button size="sm" variant="ghost" disabled={!pods?.length} onClick={() => { setSharing(note); setPodId(pods?.[0]?.id ?? ""); }} aria-label={`Share ${note.title} to a pod`}><Share2 className="size-4" /></Button>
          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => void remove(note)} aria-label={`Delete ${note.title}`}><Trash2 className="size-4" /></Button>
        </div>
      </article>
    );
  }

  function renderGroups() {
    return groups.map((semesterGroup) => <section key={semesterGroup.semester} className="space-y-4 rounded-3xl bg-secondary/30 p-3 sm:p-5">
      <div className="flex items-center gap-2 px-1"><CalendarDays className="size-4 text-primary" /><h3 className="font-semibold">{semesterGroup.semester}</h3><Badge variant="soft" className="ml-auto">{semesterGroup.courses.reduce((sum, group) => sum + group.notes.length, 0)} lectures</Badge></div>
      {semesterGroup.courses.map((courseGroup) => <section key={courseGroup.course} className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 px-1 text-sm"><BookOpen className="size-4 text-brand-sky" /><span className="text-xs text-muted-foreground">{semesterGroup.semester}</span><ChevronRight className="size-3 text-muted-foreground" /><h4 className="font-semibold">{courseGroup.course ?? "No course assigned"}</h4></div>
        <AskMyNotes scope={{ course: courseGroup.course, semester: semesterGroup.semester }} label={`Ask about ${courseGroup.course ?? "these notes"}`} />
        <div className="flex flex-wrap gap-2">
          <StudyPractice scope={{ course: courseGroup.course, semester: semesterGroup.semester }} title={courseGroup.course ?? "Unassigned course"} />
          <NoteExportMenu notes={(notes.data ?? []).filter((note) => note.semester === semesterGroup.semester && note.course === courseGroup.course)} title={`${courseGroup.course ?? "Unassigned course"} · ${semesterGroup.semester ?? "No semester"}`} allowPdf={plan.exports.includes("pdf")} />
        </div>
        <div className="stagger space-y-2">{courseGroup.notes.map(renderNote)}</div>
      </section>)}
    </section>);
  }

  if (notes.isLoading) return <div className="space-y-3"><Skeleton className="h-14 rounded-2xl" /><Skeleton className="h-28 rounded-2xl" /><Skeleton className="h-28 rounded-2xl" /></div>;
  if (notes.isError) return <div role="alert" className="space-y-3 rounded-lg bg-destructive/10 p-5 text-sm text-destructive"><p>Your library couldn’t load. Check your connection and try again.</p><Button variant="outline" onClick={() => void notes.refetch()}>Try again</Button></div>;

  return (
    <>
      <div className="space-y-7">
        <div className="relative"><Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lectures, courses or transcript words…" className="h-12 rounded-2xl bg-card/70 pl-11" aria-label="Search my library" /></div>
        {!notes.data?.length ? <div className="flex flex-col items-center rounded-3xl bg-card/45 px-6 py-10 text-center"><StudyMascot className="size-24" /><h2 className="mt-3 text-lg font-semibold">Your library is ready for lecture one</h2><p className="mt-1 max-w-sm text-sm text-muted-foreground">Record or upload from the dashboard. Your audio and notes stay private until you share them.</p></div> : <>
          {pinned.length ? <section className="space-y-3"><div className="flex items-center gap-2"><Star className="size-4 fill-current text-brand-amber" /><h2 className="font-semibold">Pinned for quick access</h2></div><div className="space-y-2">{pinned.map(renderNote)}</div></section> : null}
          <section className="space-y-4"><div className="flex items-center gap-2"><FolderOpen className="size-5 text-primary" /><div><h2 className="font-semibold">Organized</h2><p className="text-xs text-muted-foreground">Semester → Course → Lecture</p></div></div>{organized.length ? renderGroups() : <p className="rounded-2xl bg-secondary/35 p-5 text-sm text-muted-foreground">Add a semester or course when saving a lecture, or edit an existing note to organize it here.</p>}</section>
          <section className="space-y-3"><div className="flex items-center gap-2"><Mic className="size-5 text-brand-sky" /><div><h2 className="font-semibold">Unorganized</h2><p className="text-xs text-muted-foreground">Older and unlabelled lectures remain safe here.</p></div></div>{unorganized.length ? <div className="space-y-2">{unorganized.map(renderNote)}</div> : <p className="rounded-2xl bg-secondary/35 p-5 text-sm text-muted-foreground">Nothing here — every matching lecture has a semester or course.</p>}</section>
          {query && !filtered.length ? <p className="py-8 text-center text-sm text-muted-foreground">No lectures match “{query}”. Try another title or course.</p> : null}
        </>}
      </div>
      <NoteViewer note={viewing} userId={userId} semesters={semesters} courses={courses} onOpenChange={(open) => !open && setViewingId(null)} />
      <Dialog open={sharing !== null} onOpenChange={(open) => !open && setSharing(null)}><DialogContent><DialogHeader><DialogTitle>Share to a pod</DialogTitle><DialogDescription>Everyone in the pod will be able to open “{sharing?.title}”.</DialogDescription></DialogHeader><Select value={podId} onValueChange={setPodId}><SelectTrigger><SelectValue placeholder="Choose a pod" /></SelectTrigger><SelectContent>{(pods ?? []).map((pod) => <SelectItem key={pod.id} value={pod.id}>{pod.name}</SelectItem>)}</SelectContent></Select><DialogFooter><Button disabled={busy || !podId} onClick={() => void share()}>{busy ? "Sharing…" : "Share"}</Button></DialogFooter></DialogContent></Dialog>
    </>
  );
}
