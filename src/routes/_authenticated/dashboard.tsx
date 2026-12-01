import { createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowRight, FileAudio, FileText, Library, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { AiAssistant } from "@/components/ai/ai-assistant";
import { AudioHub } from "@/components/dashboard/audio-hub";
import { PersonalLibrary } from "@/components/dashboard/personal-library";
import { PageHeader } from "@/components/layout/page-header";
import { NoteViewer } from "@/components/notes/note-viewer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { usePersonalCards, usePersonalNotes } from "@/lib/library";
import { usePods } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Dashboard — Study Notes" },
      { name: "description", content: "Record lectures, revisit your notes and study together in your pods." },
      { property: "og:title", content: "Dashboard — Study Notes" },
      { property: "og:description", content: "Record lectures, revisit your notes and study together in your pods." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const pods = usePods(user?.id);
  const personalNotes = usePersonalNotes(user?.id);
  const personalCards = usePersonalCards(user?.id);
  const hash = useRouterState({ select: (state) => state.location.hash });
  const libraryOpen = hash === "library";
  const [viewingId, setViewingId] = useState<string | null>(null);
  const firstName = profile?.full_name?.split(" ")[0] || "there";
  const latestNote = personalNotes.data?.[0];
  const notes = personalNotes.data ?? [];
  const transcribed = notes.filter((note) => Boolean(note.transcript?.trim())).length;
  const transcriptProgress = notes.length ? Math.round((transcribed / notes.length) * 100) : 0;

  useEffect(() => {
    if (profile && !profile.study_profile_completed && !profile.study_profile_skipped) {
      void navigate({ to: "/onboard/profile", replace: true });
    }
  }, [profile, navigate]);

  return (
    <div className="mx-auto min-w-0 max-w-4xl">
      {/* Keep capture mounted while the library is open so recording is never interrupted. */}
      <div hidden={libraryOpen}>
        <section className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <p className="mb-3 text-sm text-muted-foreground">Welcome back, {firstName}</p>
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase text-brand-sky"><Sparkles className="size-3.5" />Your AI study space</p>
          <h1 data-tour="dashboard-hero" className="text-3xl leading-tight font-bold sm:text-4xl">Make this lecture <span className="text-gradient">count.</span></h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Record once, then turn your lecture into a transcript, clear notes, flashcards and quizzes.</p>
          <div id="recording" className="mt-2 w-full scroll-mt-28"><AudioHub pods={pods.data} userId={user?.id} focus /></div>
          <div id="assistant" className="mt-4 flex justify-center"><span data-tour="dashboard-assistant"><AiAssistant inline compact /></span></div>
        </section>

        <section className="mx-auto mt-7 max-w-2xl rounded-2xl border border-border/60 bg-card/55 p-4 shadow-card sm:p-5" aria-label="Continue studying">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase text-brand-sky">Continue studying</p><p className="mt-1 text-xs text-muted-foreground">A quick way back into your latest work.</p></div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">{notes.length} lecture{notes.length === 1 ? "" : "s"}</span>
          </div>
          {latestNote ? (
            <Button variant="ghost" className="mt-3 h-auto w-full justify-start gap-3 rounded-xl bg-secondary/55 px-3 py-3 text-left hover:bg-secondary" onClick={() => setViewingId(latestNote.id)}>
              <span className="icon-chip size-10">{latestNote.audio_url ? <FileAudio className="size-4" /> : <FileText className="size-4" />}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{latestNote.title}</span><span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{[latestNote.semester, latestNote.course].filter(Boolean).join(" · ") || "Unorganized"} · {new Date(latestNote.created_at).toLocaleDateString()}</span></span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
            </Button>
          ) : <p className="mt-3 rounded-xl bg-secondary/45 p-4 text-sm text-muted-foreground">Your first saved lecture will appear here, ready for notes and practice.</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><div className="mb-2 flex justify-between text-xs"><span className="text-muted-foreground">Lectures transcribed</span><span className="font-medium">{transcribed}/{notes.length}</span></div><Progress value={transcriptProgress} aria-label="Lecture transcription progress" /></div>
            <div><div className="mb-2 flex justify-between text-xs"><span className="text-muted-foreground">Personal flashcards</span><span className="font-medium">{personalCards.data?.length ?? 0}</span></div><Progress value={Math.min(100, (personalCards.data?.length ?? 0) * 10)} aria-label="Flashcard collection progress" /></div>
          </div>
        </section>
      </div>

      {libraryOpen && <section className="space-y-6">
        <PageHeader icon={Library} eyebrow="Your study space" title="My Library" description="Find every lecture quickly, organized by semester and course." />
        <PersonalLibrary userId={user?.id} pods={pods.data} />
      </section>}
      <NoteViewer note={personalNotes.data?.find((note) => note.id === viewingId) ?? null} userId={user?.id} onOpenChange={(open) => !open && setViewingId(null)} />
    </div>
  );
}
