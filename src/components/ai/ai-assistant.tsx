import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRouterState } from "@tanstack/react-router";
import { BookOpen, HelpCircle, KeyRound, List, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { chatWithRecording, getRecordingConversation } from "@/lib/ai.functions";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { transcriptHighlights } from "@/lib/transcript-highlights";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

interface SourceNote {
  id: string;
  title: string;
  transcript: string | null;
  summary: string | null;
}
const ACTIONS = [
  {
    label: "Bullet Points",
    prompt: "Create concise bullet points summarising this recording.",
    icon: List,
  },
  {
    label: "Key Terms",
    prompt:
      "Extract the key terms covered in this recording with clear definitions grounded in the recording.",
    icon: KeyRound,
  },
  {
    label: "Quiz Questions",
    prompt: "Create quiz questions with answers using only this recording.",
    icon: HelpCircle,
  },
];

function RecordingConversation({ note, userId }: { note: SourceNote; userId: string }) {
  const load = useServerFn(getRecordingConversation);
  const chat = useServerFn(chatWithRecording);
  const queryClient = useQueryClient();
  const queryKey = ["recording-conversation", userId, note.id];
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<{ text: string; requestId: string } | null>(null);
  const [refs, setRefs] = useState<string[]>([]);
  const [showTranscript, setShowTranscript] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const history = useInfiniteQuery({
    queryKey,
    initialPageParam: undefined as { createdAt: string; id: string } | undefined,
    queryFn: ({ pageParam }) =>
      load({ data: { noteId: note.id, ...(pageParam ? { before: pageParam } : {}) } }),
    getNextPageParam: (last) =>
      last.length === 40 && last[last.length - 1]
        ? { createdAt: last[last.length - 1]!.created_at, id: last[last.length - 1]!.id }
        : undefined,
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: chat,
    retry: false,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey });
      setPending(null);
      input.current?.focus();
    },
    onError: () => {
      input.current?.focus();
      void queryClient.invalidateQueries({ queryKey });
    },
  });
  useEffect(() => {
    if (history.isSuccess) input.current?.focus();
  }, [history.isSuccess]);
  const messages = [...(history.data?.pages ?? [])]
    .reverse()
    .flatMap((page) => [...page].reverse());
  const hasContent = Boolean(note.transcript?.trim() || note.summary?.trim());
  const canSend = hasContent && history.isSuccess && !mutation.isPending;
  function send(text: string, requestId: string = crypto.randomUUID()) {
    if (!text.trim() || !canSend) return;
    setPending({ text: text.trim(), requestId });
    setDraft("");
    mutation.mutate({ data: { noteId: note.id, question: text.trim(), requestId, history: [] } });
    input.current?.focus();
  }
  const parts = transcriptHighlights(
    note,
    refs,
    Math.ceil(((note.transcript?.length ?? 0) + (note.summary?.length ?? 0)) / 900) + 2,
  );
  return (
    <>
      <Conversation
        key={note.id}
        className="min-h-0"
        aria-label="Recording conversation"
        initial="instant"
        resize="instant"
      >
        <ConversationContent className="mx-auto w-full max-w-3xl gap-6 px-5 py-6">
          {history.isPending ? <Skeleton className="h-24 rounded-2xl" /> : null}
          {history.isError ? (
            <div role="alert" className="rounded-xl border border-destructive/30 p-4 text-sm">
              <p>{history.error.message}</p>
              <Button variant="outline" size="sm" onClick={() => void history.refetch()}>
                Retry loading conversation
              </Button>
            </div>
          ) : null}
          {history.hasNextPage ? (
            <Button
              variant="ghost"
              disabled={history.isFetchingNextPage}
              onClick={() => void history.fetchNextPage()}
            >
              Load earlier messages
            </Button>
          ) : null}
          {history.isSuccess && messages.length === 0 && !pending ? (
            <ConversationEmptyState
              icon={
                <span className="icon-chip text-ai">
                  <BookOpen className="size-6" />
                </span>
              }
              title="Let's understand this recording"
              description="Ask for an explanation, a summary or an example. I'll stay within this recording, and tell you when something wasn't covered."
            />
          ) : null}
          {!hasContent ? (
            <p
              role="status"
              className="rounded-xl border border-border bg-card/70 p-4 text-sm text-muted-foreground"
            >
              This recording has no transcript or study content yet. Open it in your library to
              transcribe it before chatting.
            </p>
          ) : null}
          {messages.map((message) => (
            <Message key={message.id} from={message.role === "user" ? "user" : "assistant"}>
              {message.role === "assistant" ? (
                <span className="flex items-center gap-2 text-xs font-semibold text-ai">
                  <BookOpen className="size-4" />
                  Study AI
                </span>
              ) : null}
              <MessageContent
                className={
                  message.role === "user"
                    ? "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground group-[.is-user]:rounded-2xl"
                    : "w-full"
                }
              >
                {message.role === "assistant" ? (
                  <MessageResponse>{message.content}</MessageResponse>
                ) : (
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>
                )}
              </MessageContent>
              {message.sources.length > 0 ? (
                <details className="rounded-xl border border-border/60 p-3 text-sm">
                  <summary className="cursor-pointer font-medium text-muted-foreground">
                    Sources from this recording ({message.sources.length})
                  </summary>
                  <div className="mt-3 space-y-3">
                    {message.sources.map((source) => (
                      <div key={source.ref}>
                        <p className="text-xs font-semibold text-ai">
                          {source.ref} · {source.noteTitle}
                        </p>
                        <blockquote className="mt-1 border-l-2 border-primary/40 pl-3 text-sm leading-relaxed text-muted-foreground">
                          {source.excerpt}
                        </blockquote>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setRefs([source.ref]);
                            setShowTranscript(true);
                          }}
                        >
                          Highlight in transcript
                        </Button>
                      </div>
                    ))}
                  </div>
                </details>
              ) : null}
            </Message>
          ))}
          {pending &&
          !messages.some((m) => m.request_id === pending.requestId && m.role === "user") ? (
            <Message from="user">
              <MessageContent className="group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground group-[.is-user]:rounded-2xl">
                <p className="whitespace-pre-wrap break-words">{pending.text}</p>
              </MessageContent>
            </Message>
          ) : null}
          {mutation.isPending ? (
            <div
              role="status"
              aria-label="Study AI is thinking"
              className="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <BookOpen className="size-4 text-ai" />
              <Shimmer className="motion-reduce:animate-none">Reading your recording…</Shimmer>
            </div>
          ) : null}
          {mutation.isError ? (
            <div role="alert" className="rounded-xl border border-destructive/30 p-4 text-sm">
              <p>{mutation.error.message}</p>
              {pending ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={() => send(pending.text, pending.requestId)}
                >
                  Retry answer
                </Button>
              ) : null}
            </div>
          ) : null}
        </ConversationContent>
        <ConversationScrollButton aria-label="Scroll to latest message" />
      </Conversation>
      <div className="shrink-0 space-y-3 border-t border-border/60 bg-background/95 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <details
          open={showTranscript}
          onToggle={(e) => setShowTranscript(e.currentTarget.open)}
          className="rounded-xl border border-border/50 px-3 py-2 text-sm"
        >
          <summary className="cursor-pointer text-muted-foreground">Recording transcript</summary>
          <div
            data-testid="assistant-transcript"
            className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed"
          >
            {note.transcript ? (
              parts.map((part, index) =>
                part.highlighted ? (
                  <mark key={index} className="rounded bg-brand-amber/25 text-foreground">
                    {part.text}
                  </mark>
                ) : (
                  <span key={index}>{part.text}</span>
                ),
              )
            ) : (
              <p className="text-muted-foreground">
                No transcript available. Answers use this recording's saved summary.
              </p>
            )}
          </div>
        </details>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested study prompts">
          {ACTIONS.map(({ label, prompt, icon: Icon }) => (
            <Button
              key={label}
              size="sm"
              variant="outline"
              className="rounded-full text-xs"
              disabled={!canSend}
              onClick={() => send(prompt)}
            >
              <Icon className="size-3.5 text-ai" />
              {label}
            </Button>
          ))}
        </div>
        <PromptInput
          onSubmit={({ text }) => send(text)}
          className="rounded-2xl bg-card"
          maxFiles={0}
        >
          <PromptInputTextarea
            ref={input}
            aria-label="Ask about this recording"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={!hasContent || !history.isSuccess}
            maxLength={4000}
            placeholder="Ask about this recording…"
            className="min-h-16 text-base sm:text-sm"
          />
          <PromptInputFooter className="justify-between">
            <span className="text-[11px] text-muted-foreground">
              Only this recording · History saved privately
            </span>
            <PromptInputSubmit
              aria-label="Send message"
              status={mutation.isPending ? "submitted" : "ready"}
              disabled={!canSend || !draft.trim()}
              className="size-9 rounded-full"
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </>
  );
}

export function AiAssistant({
  inline = false,
  compact = false,
}: {
  inline?: boolean;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [noteId, setNoteId] = useState("");
  const { user } = useAuth();
  const hash = useRouterState({ select: (state) => state.location.hash });
  useEffect(() => {
    if (inline && hash === "assistant") setOpen(true);
  }, [hash, inline]);
  const notes = useQuery({
    queryKey: ["ai-source-notes", user?.id],
    enabled: open && Boolean(user),
    queryFn: async (): Promise<Pick<SourceNote, "id" | "title">[]> => {
      const all: Pick<SourceNote, "id" | "title">[] = [];
      for (let offset = 0; ;) {
        const { data, error } = await supabase
          .from("notes")
          .select("id, title")
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(offset, offset + 99);
        if (error) throw error;
        if (!data?.length) break;
        all.push(...data);
        offset += data.length;
      }
      return all;
    },
  });
  const selectedNote = useQuery({
    queryKey: ["assistant-recording", user?.id, noteId],
    enabled: open && Boolean(user && noteId),
    queryFn: async (): Promise<SourceNote> => {
      const { data, error } = await supabase
        .from("notes")
        .select("id, title, transcript, summary")
        .eq("id", noteId)
        .single();
      if (error || !data) throw new Error("This recording couldn't load. Please try again.");
      return data;
    },
    retry: false,
  });
  const note = selectedNote.data;
  return (
    <>
      {compact ? (
        <Button
          variant="outline"
          size="lg"
          onClick={() => setOpen(true)}
          className="glow-ring h-12 gap-2 rounded-full border-primary/25 bg-card/80 px-6 text-sm font-semibold shadow-glow"
          aria-label="Open AI assistant"
        >
          <MessageCircle className="size-5 text-ai" />
          Ask AI Assistant
        </Button>
      ) : inline ? (
        <section className="space-y-5 border-y border-brand-purple/20 bg-accent/30 px-5 py-6">
          <span className="icon-chip text-ai">
            <BookOpen className="size-5" />
          </span>
          <h2 className="text-lg font-semibold">AI Assistant</h2>
          <p className="text-sm text-muted-foreground">A conversation with your recording.</p>
          <Button
            onClick={() => setOpen(true)}
            className="w-full justify-between"
            aria-label="Open AI assistant"
          >
            Study with AI <MessageCircle className="size-4" />
          </Button>
        </section>
      ) : (
        <Button
          onClick={() => setOpen(true)}
          size="icon"
          aria-label="Open AI assistant"
          className="fixed right-5 bottom-5 z-40 size-14 rounded-full shadow-glow"
        >
          <MessageCircle className="size-6" />
        </Button>
      )}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          data-feature="ai"
          className="ai-stage flex h-dvh w-full flex-col gap-0 p-0 sm:max-w-2xl"
        >
          <div className="shrink-0 space-y-3 border-b border-border/60 px-5 pt-5 pb-4 pr-12">
            <SheetHeader className="text-left">
              <SheetTitle className="flex items-center gap-2">
                <BookOpen className="size-5 text-ai" />
                Study AI
              </SheetTitle>
              <SheetDescription>
                Chat with your recording. Understand more, one question at a time.
              </SheetDescription>
            </SheetHeader>
            <label
              htmlFor="assistant-recording"
              className="block text-xs font-medium text-muted-foreground"
            >
              {note ? "Selected recording · Change recording" : "Choose a recording to start"}
            </label>
            {notes.isPending ? (
              <Skeleton className="h-10 rounded-xl" />
            ) : (
              <Select value={noteId} onValueChange={setNoteId}>
                <SelectTrigger
                  id="assistant-recording"
                  disabled={notes.isError}
                  aria-label="Recording or note"
                  className="min-w-0 rounded-xl bg-card/70"
                >
                  <SelectValue placeholder="Choose a recording…" />
                </SelectTrigger>
                <SelectContent data-feature="ai">
                  {notes.data?.length ? (
                    notes.data.map((n) => (
                      <SelectItem key={n.id} value={n.id}>
                        {n.title}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="p-3 text-sm text-muted-foreground">
                      No recordings yet. Record a lecture in your dashboard first.
                    </div>
                  )}
                </SelectContent>
              </Select>
            )}
            {notes.isError ? (
              <div role="alert" className="text-sm">
                <p>Your recordings couldn't load.</p>
                <Button size="sm" variant="outline" onClick={() => void notes.refetch()}>
                  Retry loading notes
                </Button>
              </div>
            ) : null}
          </div>
          {noteId && selectedNote.isPending ? (
            <Skeleton className="m-5 h-40 rounded-2xl" />
          ) : selectedNote.isError ? (
            <div role="alert" className="p-5 text-sm">
              <p>{selectedNote.error.message}</p>
              <Button variant="outline" onClick={() => void selectedNote.refetch()}>
                Retry loading recording
              </Button>
            </div>
          ) : note && user ? (
            <RecordingConversation key={`${user.id}:${note.id}`} note={note} userId={user.id} />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-8 text-center">
              <div className="ai-orb is-small mb-6" aria-hidden="true">
                <span className="ai-orb-layer ai-orb-glow" />
                <span className="ai-orb-layer ai-orb-fibres" />
                <span className="ai-orb-core" />
              </div>
              <h3 className="font-serif text-2xl">Your recording. A real conversation.</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Select a recording above to ask questions, explore key ideas and make study
                material. Each recording has its own private conversation.
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
