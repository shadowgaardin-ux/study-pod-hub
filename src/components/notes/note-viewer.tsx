import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, HelpCircle, KeyRound, List, Loader2, Save, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { AskMyNotes } from "@/components/notes/ask-my-notes";
import { CourseOrganizationFields } from "@/components/notes/course-organization-fields";
import { NoteExportMenu } from "@/components/notes/note-export-menu";
import { NoteShare } from "@/components/notes/note-share";
import { StudyPractice } from "@/components/notes/study-practice";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { studyAction } from "@/lib/ai.functions";
import { cleanOrganizationLabel } from "@/lib/course-organization";
import { planFor } from "@/lib/tiers";
import { transcribeNote } from "@/lib/transcribe.functions";

export interface ViewableNote {
  id: string;
  title: string;
  audio_url: string | null;
  transcript: string | null;
  summary: string | null;
  semester: string | null;
  course: string | null;
  created_at: string;
  created_by: string;
}

type Action = "bullets" | "terms" | "quiz";
const ACTIONS: { key: Action; label: string; icon: typeof List }[] = [
  { key: "bullets", label: "Bullet points", icon: List },
  { key: "terms", label: "Key terms", icon: KeyRound },
  { key: "quiz", label: "Quiz questions", icon: HelpCircle },
];

const AUDIO_EXT = ["mp3", "wav", "m4a", "ogg", "webm", "mp4", "aac"];

export function NoteViewer({
  note,
  userId,
  onOpenChange,
  semesters = [],
  courses = [],
}: {
  note: ViewableNote | null;
  userId: string | undefined;
  onOpenChange: (open: boolean) => void;
  semesters?: string[];
  courses?: string[];
}) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const runTranscribe = useServerFn(transcribeNote);
  const runAi = useServerFn(studyAction);
  const [text, setText] = useState("");
  const [savedText, setSavedText] = useState("");
  const [semester, setSemester] = useState("");
  const [course, setCourse] = useState("");
  const [savedSemester, setSavedSemester] = useState<string | null>(null);
  const [savedCourse, setSavedCourse] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState(false);
  const [fileAttempt, setFileAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [action, setAction] = useState<Action | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const canEdit = Boolean(note && userId && note.created_by === userId);
  const isAudio = Boolean(
    note?.audio_url && AUDIO_EXT.includes(note.audio_url.split(".").pop()?.toLowerCase() ?? ""),
  );

  useEffect(() => {
    setText(note?.transcript ?? "");
    setSavedText(note?.transcript ?? "");
    setSemester(note?.semester ?? "");
    setCourse(note?.course ?? "");
    setSavedSemester(note?.semester ?? null);
    setSavedCourse(note?.course ?? null);
    setResults([]);
    setAction(null);
    setAudioUrl(null);
    setFileError(false);
    if (!note?.audio_url) return;
    let cancelled = false;
    void supabase.storage
      .from("pod-audio")
      .createSignedUrl(note.audio_url, 120)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) setFileError(true);
        else setAudioUrl(data.signedUrl);
      }).catch(() => { if (!cancelled) setFileError(true); });
    return () => {
      cancelled = true;
    };
    // Re-run only when a different note is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id, fileAttempt]);

  async function save() {
    if (!note) return;
    setSaving(true);
    const nextSemester = cleanOrganizationLabel(semester);
    const nextCourse = cleanOrganizationLabel(course);
    const { error } = await supabase
      .from("notes")
      .update({
        transcript: text.trim() || null,
        semester: nextSemester,
        course: nextCourse,
      })
      .eq("id", note.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSavedText(text);
    setSemester(nextSemester ?? "");
    setCourse(nextCourse ?? "");
    setSavedSemester(nextSemester);
    setSavedCourse(nextCourse);
    toast.success("Note changes saved");
    await queryClient.invalidateQueries();
  }

  async function transcribe() {
    if (!note?.audio_url) return;
    setTranscribing(true);
    try {
      const res = await runTranscribe({ data: { noteId: note.id, audioPath: note.audio_url } });
      setText(res.transcript);
      setSavedText(res.transcript);
      toast.success("Transcript ready");
      await queryClient.invalidateQueries();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Transcription failed");
    } finally {
      setTranscribing(false);
    }
  }

  async function runAction(key: Action) {
    const source = [note?.summary, text].filter(Boolean).join("\n\n").trim();
    if (!source) return;
    setAction(key);
    setResults([]);
    setAiBusy(true);
    try {
      const res = await runAi({ data: { action: key, text: source.slice(0, 60000) } });
      setResults(res.items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "AI request failed");
    } finally {
      setAiBusy(false);
    }
  }

  const dirty =
    text !== savedText ||
    cleanOrganizationLabel(semester) !== savedSemester ||
    cleanOrganizationLabel(course) !== savedCourse;

  return (
    <Sheet open={note !== null} onOpenChange={onOpenChange}>
      <SheetContent data-feature="library" className="flex w-full flex-col gap-0 overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="display pr-6">{note?.title}</SheetTitle>
          <SheetDescription>
            {note ? new Date(note.created_at).toLocaleString() : null}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 px-4 pb-8">
          {canEdit ? (
            <div className="border-b border-border pb-5">
              <CourseOrganizationFields
                semester={semester}
                course={course}
                semesters={semesters}
                courses={courses}
                disabled={saving}
                onSemesterChange={setSemester}
                onCourseChange={setCourse}
              />
            </div>
          ) : note?.semester || note?.course ? (
            <p className="text-sm text-muted-foreground">
              {[note.semester, note.course].filter(Boolean).join(" · ")}
            </p>
          ) : null}

          {note?.audio_url && fileError ? <div role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm"><p>Your file couldn’t load. Check your connection and try again.</p><Button variant="ghost" size="sm" onClick={() => setFileAttempt((attempt) => attempt + 1)}>Retry loading file</Button></div> : isAudio ? (
            audioUrl ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <audio controls src={audioUrl} onError={() => setFileError(true)} className="w-full" />
            ) : (
              <p className="text-sm text-muted-foreground">Loading audio…</p>
            )
          ) : note?.audio_url ? audioUrl ? <Button asChild variant="outline"><a href={audioUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" />Open uploaded resource</a></Button> : <p role="status" className="text-sm text-muted-foreground">Loading resource…</p> : null}

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium">Transcript</h3>
              {isAudio ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1.5"
                  disabled={transcribing || !canEdit}
                  onClick={() => void transcribe()}
                >
                  {transcribing ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="size-3.5" />
                  )}
                  {savedText ? "Re-transcribe" : "Transcribe"}
                </Button>
              ) : null}
            </div>
            {transcribing ? (
              <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                Transcribing your recording — this can take up to a minute…
              </p>
            ) : (
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                readOnly={!canEdit}
                rows={12}
                placeholder={
                  isAudio
                    ? "No transcript yet — tap Transcribe, or type your notes here."
                    : "Type your notes here."
                }
              />
            )}
            <div className="flex flex-wrap gap-2">
              {canEdit ? (
                <Button
                  size="sm"
                  className="gap-1.5"
                  disabled={!dirty || saving}
                  onClick={() => void save()}
                >
                  {saving ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Save className="size-3.5" />
                  )}
                  Save changes
                </Button>
              ) : null}
              {note ? <NoteExportMenu notes={[{ ...note, transcript: text }]} title={note.title} allowPdf={planFor(profile?.tier).exports.includes("pdf")} /> : null}
              {note && canEdit ? <NoteShare key={note.id} noteId={note.id} title={note.title} /> : null}
            </div>
          </div>

          {note?.summary ? (
            <div className="space-y-1">
              <h3 className="text-sm font-medium">Summary</h3>
              <p className="text-sm text-muted-foreground">{note.summary}</p>
            </div>
          ) : null}

          {note ? (
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Ask My Notes</h3>
              <AskMyNotes key={note.id} scope={{ noteId: note.id }} label="Ask a question about this lecture" />
              <StudyPractice key={`practice-${note.id}`} scope={{ noteId: note.id }} title={note.title} />
            </div>
          ) : null}

          <div className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-sm font-medium">
              <Sparkles className="size-4 text-ai" /> Ask AI about this note
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {ACTIONS.map(({ key, label, icon: Icon }) => (
                <Button
                  key={key}
                  size="sm"
                  variant={action === key ? "default" : "outline"}
                  className="gap-1.5"
                  disabled={aiBusy || (!text.trim() && !note?.summary)}
                  onClick={() => void runAction(key)}
                >
                  {aiBusy && action === key ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Icon className="size-3.5" />
                  )}
                  <span className="truncate">{label}</span>
                </Button>
              ))}
            </div>
            {results.length > 0 ? (
              <ul className="space-y-2 rounded-lg border border-border p-4 text-sm">
                {results.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
