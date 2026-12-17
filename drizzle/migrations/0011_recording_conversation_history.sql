CREATE TABLE public.recording_chat_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 note_id uuid NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
 role text NOT NULL CHECK (role IN ('user','assistant')),
 content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 32000),
 sources jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sources) = 'array'),
 request_id uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id, note_id, request_id, role)
);
CREATE INDEX recording_chat_messages_note_idx ON public.recording_chat_messages(note_id);
CREATE INDEX recording_chat_messages_history_idx ON public.recording_chat_messages(user_id, note_id, created_at, id);
GRANT SELECT, INSERT ON public.recording_chat_messages TO authenticated;
GRANT ALL ON public.recording_chat_messages TO service_role;
ALTER TABLE public.recording_chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own accessible recording conversations" ON public.recording_chat_messages FOR SELECT TO authenticated USING (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.notes n WHERE n.id = note_id));
CREATE POLICY "Save own accessible recording conversations" ON public.recording_chat_messages FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.notes n WHERE n.id = note_id));