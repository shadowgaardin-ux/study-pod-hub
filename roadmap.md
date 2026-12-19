# Plan limits and conversational AI Assistant
- [ ] Enforce Free 3 / Pro 10 / Max unlimited pod memberships across creation, invite joins and request approval; verify with isolated test accounts.
- [x] Add authenticated selected-recording requests, follow-up context and validated source passages using the existing Gemini provider.
- [x] Apply one private conversation per recording, saved across visits and devices as confirmed.
- [ ] Finish browser verification of the chat composer, study suggestions, recording switching, source failures and responsive layouts, including anonymous history isolation.
- [ ] Run regression and build checks; live Gemini verification requires a configured key in the checked server.

# Application quality refinement
- [ ] Fix and verify anchored mobile navigation: hidden by default, toggle/outside/Escape dismissal, link navigation and desktop resize.
- [ ] Check public and signed-in pages at mobile/tablet/desktop sizes; fix confirmed control and file-loading issues.
- [ ] Run regression tests and preview checks; document external services and flows that cannot be verified here.

# Complete Study Notes UI/UX overhaul
- [x] Make Soft/Colorful mode distinctly dusky and multi-accent across the app while preserving Light/Dark, then verify signed-in screens and interactions.
- [x] Simplify dashboard and global navigation; remove duplicate actions, add mobile navigation and history-based back behavior.
- [x] Rebuild Personal Library as an organized, searchable lecture list with breadcrumbs and local favorites.
- [x] Make Google the only visible sign-in method and add optional first-login study-profile setup with animated workflow guidance.
- [x] Add profile-aware pod suggestions and improve pod empty/loading presentation.
- [x] Add the Study Notes mascot, quicker study interactions, quiz feedback and celebratory progress.
- [x] Expand Settings, appearance/motion and notification preferences; add support plus Privacy, Terms and Data pages.
- [x] Verify recording/transcription handlers remain untouched; 26 regression tests and automatic build pass; signed-in desktop/mobile themes, recording save, transcript readback, playback, note edits, TXT/DOCX exports and AI source selection verified.

# Completion of remaining features
- [x] Connect lecture/course study tools, public view/edit/revoke sharing and course exports while preserving the finished themes; signed-in practice ratings and both quiz types, anonymous sharing/edit/revoke, original-note readback, mobile layouts and DOCX content verified with temporary content removed.
- [ ] Verify live AI generation/transcription — requires a configured AI provider in the tested environment; this check used browser-recognized transcript text, not a Gemini response.
- [ ] Verify paid-plan activation and two-account pod approval — requires an authorized payment cycle and second account.
- [ ] Verify independent Vercel deployment and auth redirects — requires deployment access.

# Completed foundations
- [x] Semester/course organization, recording reliability, compact AI dashboard, premium theme and six-step guided tour.
- [x] Existing security, payment, recording, transcription, Ask My Notes and pod functionality preserved.

# Trial and plan update
- [x] Add secure first-signup three-day Max access and expiry handling; new-account trial readback and blocked client tier/trial changes verified.
- [x] Update monthly/semester prices in verification, activation and displays: Pro ₦1,500 / Max ₦3,000 monthly; Pro ₦3,600 / Max ₦7,200 for three months.
- [x] Polish paid-plan presentation; 37 regression tests plus the four-test profile suite pass, automatic build OK, signed-in onboarding/dashboard and 390px/740px/1280px billing layouts checked in all three themes. Live payment-cycle verification remains in the external-access backlog above.
