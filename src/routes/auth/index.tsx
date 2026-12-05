import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { useCallback, useEffect } from "react";
import { z } from "zod";

import { GoogleButton } from "@/components/google-button";
import { StudyMascot } from "@/components/study-mascot";
import { StudyNotesBrand } from "@/components/study-notes-brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { postAuthDestination, rememberPendingPlan } from "@/lib/auth-navigation";

const authSearchSchema = z.object({
  signup: z.boolean().optional(),
  plan: z.enum(["Free", "Pro", "Max"] as const).optional(),
  next: z.string().optional(),
});

export const Route = createFileRoute("/auth/")({
  validateSearch: authSearchSchema.parse,
  head: () => ({ meta: [
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    { title: "Continue with Google — Study Notes" },
    { name: "description", content: "Sign in securely to your Study Notes lectures, study tools and pods." },
    { property: "og:title", content: "Continue with Google — Study Notes" },
    { property: "og:description", content: "Sign in securely to your Study Notes lectures, study tools and pods." },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { signup, plan } = Route.useSearch();
  const { session, loading } = useAuth();
  useEffect(() => { rememberPendingPlan(plan); }, [plan]);
  const goAfterAuth = useCallback(() => {
    sessionStorage.removeItem("study-notes:post-auth-next");
    void navigate({ to: postAuthDestination(), replace: true });
  }, [navigate]);
  useEffect(() => { if (!loading && session) goAfterAuth(); }, [loading, session, goAfterAuth]);

  return (
    <div className="aurora flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between px-5 py-5"><Link to="/" className="flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Back home</Link><ThemeToggle /></header>
      <main className="grid flex-1 items-center gap-10 px-5 pb-16 pt-4 lg:grid-cols-2 lg:px-[10vw]">
        <section className="hidden justify-center lg:flex"><div className="max-w-md"><StudyMascot className="size-44" pointing /><h1 className="mt-6 text-4xl font-bold leading-tight">Your next great study session starts here.</h1><p className="mt-4 leading-7 text-muted-foreground">Lectures become transcripts, notes, flashcards and quizzes — all in one calm workspace.</p><div className="mt-6 space-y-2 text-sm">{["Private by default", "Organized by semester and course", "Built for studying together"].map((item) => <p key={item} className="flex items-center gap-2"><Check className="size-4 text-brand-teal" />{item}</p>)}</div></div></section>
        <section className="mx-auto w-full max-w-md"><div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left"><StudyNotesBrand /><p className="mt-3 text-sm text-muted-foreground">One secure account for your whole study journey.</p></div>
          <div className="surface glow-ring rounded-3xl p-7 sm:p-8">
            <h2 className="text-2xl font-semibold">{signup ? "Create your Study Notes account" : "Welcome back"}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Continue with Google to {signup ? "set up your study space" : "open your study space"}. No separate password needed.</p>
            <p className="mt-5 rounded-xl bg-accent px-3 py-3 text-sm leading-6 text-accent-foreground"><span className="font-semibold">New here? Enjoy 3 days of Max, free.</span><br />All Max features. No card or automatic charge.{plan && plan !== "Free" ? ` You can choose ${plan} after trying it.` : ""}</p>
            <div className="mt-6"><GoogleButton label={signup ? "Sign up with Google" : "Continue with Google"} /></div>
            <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-teal" />Your existing notes and pods stay attached to your account.</p>
          </div>
          <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">By continuing, you acknowledge our <Link to="/terms" className="text-primary underline underline-offset-2">Terms</Link> and <Link to="/privacy" className="text-primary underline underline-offset-2">Privacy Policy</Link>.</p>
        </section>
      </main>
    </div>
  );
}
