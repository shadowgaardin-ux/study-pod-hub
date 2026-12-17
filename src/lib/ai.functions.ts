import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { recordingChatInput } from "./recording-chat";

async function askJson(prompt: string): Promise<unknown> {
  const { generateText } = await import("./ai-provider.server");
  const content =
    (await generateText(
      "You are a study assistant. Always reply with valid JSON only.",
      prompt,
      true,
    )) || "{}";
  try {
    return JSON.parse(content.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    throw new Error("The AI returned an unreadable answer — please try again.");
  }
}

const PROMPTS = {
  bullets: 'Summarise these notes into 5-8 concise bullet points. JSON: {"items": string[]}',
  terms:
    'Extract the 8-12 most important key terms with a one-line definition each, formatted "Term — definition". JSON: {"items": string[]}',
  quiz: 'Write 5 short-answer study questions with answers, formatted "Q: ... — A: ...". JSON: {"items": string[]}',
} as const;

export const studyAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({ action: z.enum(["bullets", "terms", "quiz"]), text: z.string().min(1).max(60000) })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const out = (await askJson(`${PROMPTS[data.action]}\n\nNotes:\n${data.text}`)) as {
      items?: unknown;
    };
    const items = Array.isArray(out.items)
      ? out.items.filter((i): i is string => typeof i === "string")
      : [];
    if (!items.length) throw new Error("The AI didn't return anything — try again.");
    return { items };
  });

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const chatWithRecording = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => recordingChatInput.parse(data))
  .handler(async ({ data, context }) => {
    const { data: note, error } = await context.supabase
      .from("notes")
      .select("id, title, transcript, summary")
      .eq("id", data.noteId)
      .single();
    if (error || !note)
      throw new Error("This recording isn't available to your account. Choose another recording.");
    const { recordingChatContext, recordingChatAnswer, RECORDING_ONLY_SYSTEM } =
      await import("./recording-chat");
    const { generateText } = await import("./ai-provider.server");
    if (!data.requestId) throw new Error("A conversation request ID is required.");
    const { data: previous, error: previousError } = await context.supabase
      .from("recording_chat_messages")
      .select("content, sources")
      .eq("user_id", context.userId)
      .eq("note_id", data.noteId)
      .eq("request_id", data.requestId)
      .eq("role", "assistant")
      .maybeSingle();
    if (previousError) throw new Error("Couldn't check saved conversation. Please try again.");
    const { data: saved, error: historyError } = await context.supabase
      .from("recording_chat_messages")
      .select("note_id, role, content")
      .eq("user_id", context.userId)
      .eq("note_id", data.noteId)
      .neq("request_id", data.requestId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(200);
    if (historyError) throw new Error("Couldn't load your conversation. Please try again.");
    const history = (saved ?? [])
      .reverse()
      .map((m) => ({
        noteId: m.note_id,
        role: m.role === "user" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      }));
    const prepared = recordingChatContext(note, { ...data, history });
    if (previous) {
      const refs = z.array(z.object({ ref: z.string() })).safeParse(previous.sources);
      return recordingChatAnswer(prepared.sections, {
        answer: previous.content,
        covered: refs.success && refs.data.length > 0,
        sources: refs.success ? refs.data.map((s) => s.ref) : [],
      });
    }
    const { error: userSaveError } = await context.supabase.from("recording_chat_messages").upsert(
      {
        user_id: context.userId,
        note_id: data.noteId,
        role: "user",
        content: data.question,
        request_id: data.requestId,
      },
      { onConflict: "user_id,note_id,request_id,role", ignoreDuplicates: true },
    );
    if (userSaveError) throw new Error("Your message couldn't be saved. Please try again.");
    const text = await generateText(RECORDING_ONLY_SYSTEM, prepared.prompt, true);
    let output: unknown;
    try {
      output = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
    } catch {
      throw new Error("The AI returned an unreadable answer. Please try again.");
    }
    const answer = recordingChatAnswer(prepared.sections, output);
    const { error: answerSaveError } = await context.supabase
      .from("recording_chat_messages")
      .insert({
        user_id: context.userId,
        note_id: data.noteId,
        role: "assistant",
        content: answer.answer,
        sources: answer.sources,
        request_id: data.requestId,
      });
    if (answerSaveError)
      throw new Error(
        "The AI replied, but its answer couldn't be saved. Check your conversation before sending again.",
      );
    return answer;
  });

export const getRecordingConversation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        noteId: z.string().uuid(),
        before: z
          .object({ createdAt: z.string().datetime({ offset: true }), id: z.string().uuid() })
          .optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    // Confirm access even for empty conversations, and avoid disclosing inaccessible note IDs.
    const { data: note, error: noteError } = await context.supabase
      .from("notes")
      .select("id")
      .eq("id", data.noteId)
      .single();
    if (!note || noteError) throw new Error("This recording isn't available to your account.");
    let query = context.supabase
      .from("recording_chat_messages")
      .select("id, note_id, role, content, sources, created_at, request_id")
      .eq("user_id", context.userId)
      .eq("note_id", data.noteId);
    if (data.before)
      query = query.or(
        `created_at.lt.${data.before.createdAt},and(created_at.eq.${data.before.createdAt},id.lt.${data.before.id})`,
      );
    const { data: messages, error } = await query
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(40);
    if (error) throw new Error("Couldn't load saved messages. Please try again.");
    return (messages ?? []).map((message) => ({
      ...message,
      sources: z
        .array(
          z.object({
            ref: z.string(),
            noteId: z.string(),
            noteTitle: z.string(),
            excerpt: z.string(),
          }),
        )
        .catch([])
        .parse(message.sources)
        .filter((s) => s.noteId === data.noteId),
    }));
  });

export const generatePodQuiz = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ podId: z.string().uuid(), count: z.number().int().min(3).max(15) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: notes, error } = await context.supabase
      .from("notes")
      .select("title, transcript, summary")
      .eq("pod_id", data.podId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error(error.message);
    const text = (notes ?? [])
      .map((n) => [n.title, n.summary, n.transcript].filter(Boolean).join("\n"))
      .join("\n\n---\n\n")
      .slice(0, 60000);
    if (!(notes ?? []).some((n) => n.transcript || n.summary)) {
      throw new Error("Add or transcribe some notes in this pod first.");
    }
    const out = (await askJson(
      `Create ${data.count} multiple-choice questions from these lecture notes. Each has exactly 4 options and one correct answer (0-based index). JSON: {"questions": [{"question": string, "options": string[4], "answer": number, "explanation": string}]}\n\nNotes:\n${text}`,
    )) as { questions?: unknown };
    const questions = (Array.isArray(out.questions) ? out.questions : []).filter(
      (q): q is QuizQuestion =>
        !!q &&
        typeof (q as QuizQuestion).question === "string" &&
        Array.isArray((q as QuizQuestion).options) &&
        (q as QuizQuestion).options.length >= 2 &&
        typeof (q as QuizQuestion).answer === "number",
    );
    if (!questions.length) throw new Error("The AI didn't return a quiz — try again.");
    return { questions };
  });

export interface AskNotesSource {
  ref: string;
  noteId: string;
  noteTitle: string;
  excerpt: string;
}

export const askMyNotes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        question: z.string().trim().min(2).max(1000),
        noteId: z.string().uuid().optional(),
        course: z.string().max(120).nullable().optional(),
        semester: z.string().max(120).nullable().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { buildSections, pickSources } = await import("./ask-notes");
    let q = context.supabase.from("notes").select("id, title, transcript, summary");
    if (data.noteId) q = q.eq("id", data.noteId);
    else {
      q = q.eq("created_by", context.userId);
      q = data.course ? q.eq("course", data.course) : q.is("course", null);
      q = data.semester ? q.eq("semester", data.semester) : q.is("semester", null);
    }
    const { data: notes, error } = await q.order("created_at", { ascending: false }).limit(30);
    if (error) throw new Error("Couldn't load your notes — please try again.");
    const sections = buildSections(notes ?? []);
    if (!sections.length)
      throw new Error(
        "There's no transcript or summary to search yet. Transcribe a lecture first.",
      );
    const out = (await askJson(
      `Answer the student's question using ONLY the note sections below. If the sections don't contain the answer, say so plainly and do not use outside knowledge. Keep the answer short and clear. Cite the refs of the sections you used.\nJSON: {"answer": string, "sources": string[]}\n\nQuestion: ${data.question}\n\nSections:\n${sections.map((s) => `[${s.ref}] (${s.noteTitle}) ${s.text}`).join("\n")}`,
    )) as { answer?: unknown; sources?: unknown };
    const answer = typeof out.answer === "string" ? out.answer.trim() : "";
    if (!answer) throw new Error("The AI didn't return an answer — try again.");
    const sources: AskNotesSource[] = pickSources(sections, out.sources).map((s) => ({
      ref: s.ref,
      noteId: s.noteId,
      noteTitle: s.noteTitle,
      excerpt: s.text.slice(0, 320),
    }));
    return { answer, sources };
  });
