<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Payments use Paystack via server functions (src/lib/payments.functions.ts) plus a signed webhook at /api/public/paystack-webhook; plans are only changed server-side after verification — naira support, no Lovable paid-plan requirement.
- Keep pod workspace presentation in its existing route and tab components, reusing the same queries and mutation handlers so visual updates do not alter access or data contracts.
- Keep the compact AI dashboard on its existing route: expose its existing library tabs through hash navigation and recording options through disclosure, reusing all queries and handlers to preserve feature contracts.
- Keep dashboard library, recording and assistant sidebar entries as same-page hash navigation; this exposes existing tools without duplicating screens or data flows.
- Use the shared post-auth destination for completed email and Google sign-ins, so auth redirects remain consistent.
- Select Nitro's Vercel preset only when VERCEL=1, preserving the existing Lovable deployment target elsewhere.
- Enforce pod membership, plan-based pod allowances, immutable ownership, recording counts and attachment access at the database/storage boundary; browser checks alone are bypassable.
- Scope recording recovery to its authenticated owner and authorize note/audio pairs before transcription; shared devices and mismatched IDs must not leak private recordings.
- Shared identity triggers must branch by table before referencing row fields; SQL boolean short-circuiting cannot safely guard fields absent from a record type.
- Apply verified payments through the service-role-only atomic database function; payment insertion and tier activation must succeed or roll back together.
- Quote search filter literals and neutralize spreadsheet formula cells in exports; user content must not become query syntax or executable formulas.
- Plan activation uses the service-role RPC when SUPABASE_SERVICE_ROLE_KEY exists, else a proof-gated RPC (hashed PAYMENT_ACTIVATION_SECRET); non-Lovable hosts like Vercel lack the admin key.
- Open signed-in screens with the shared `PageHeader` and style surfaces through shared primitives/utilities (Card, Button, Badge, `icon-chip`, `glow-ring`); page-level one-off styling drifts from the single design language.
- Onboarding tour state lives in the signed-in user's auth metadata (cross-device) with a per-user localStorage cache; tour targets use `data-tour` attributes with visible-element fallbacks so the sidebar-less mobile layout still works.
- Render all brand placements through StudyNotesBrand using the exact uploaded logo pointer and display-only theme filters/blending; derive the favicon from the same artwork so its shape stays consistent without modifying the source.
- Resolve the shared logo asset against the Lovable hosting origin and fall back to the matching local favicon on image errors; external hosts do not serve Lovable asset paths.
- Keep recording/upload actions in AudioHub; advance processing status only after storage upload and note insertion succeed, and reuse the existing transcription function and NoteViewer for results.
- Share quiz progress presentation through PracticeProgress and define companion/appearance/motion styles in the global token stylesheet so lecture and pod practice remain consistent without changing study handlers.
- Scope Soft theme overrides to `.soft` and use `data-feature` on screens, navigation and portalled tools for accent inheritance; this keeps shared styling consistent without altering Light/Dark or feature logic.
- Use StudyPractice and NoteExportMenu in lecture/course views; public share pages call capability RPCs without exposing audio or private file access, so study tools stay scoped and anonymous sharing remains explicit.

- Assign one-time trials only in the signup trigger; protect their expiry on profile writes and resolve paid/trial access through plan-access so expiry never depends solely on browser state.
- Keep mobile navigation in a controlled, conditionally mounted anchored popover; close on navigation and desktop resize so it never leaks into page content.
- Keep the Assistant on its existing surface with one private persisted conversation per user/recording; authorize the note and load history server-side for every Gemini request, and validate citations against that recording only.
