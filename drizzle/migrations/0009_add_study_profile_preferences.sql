ALTER TABLE public.profiles
  ADD COLUMN department text,
  ADD COLUMN program text,
  ADD COLUMN study_level text,
  ADD COLUMN interests text[] NOT NULL DEFAULT '{}',
  ADD COLUMN study_profile_completed boolean NOT NULL DEFAULT false,
  ADD COLUMN study_profile_skipped boolean NOT NULL DEFAULT false,
  ADD COLUMN notification_preferences jsonb NOT NULL DEFAULT '{"studyReminders":true,"practiceReminders":true,"podNotifications":true}'::jsonb;

COMMENT ON COLUMN public.profiles.study_profile_completed IS 'Optional study-profile setup completed; never used for authorization.';
COMMENT ON COLUMN public.profiles.study_profile_skipped IS 'Optional study-profile setup skipped; never used for authorization.';