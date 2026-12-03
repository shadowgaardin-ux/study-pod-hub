import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Brain, Check, Layers, Mic, Sparkles, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { StudyMascot } from "@/components/study-mascot";
import { StudyNotesBrand } from "@/components/study-notes-brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { takePendingPlan } from "@/lib/auth-navigation";
import { parseInterests } from "@/lib/study-profile";

export const Route = createFileRoute("/onboard/profile")({
  ssr: false,
  head: () => ({ meta: [
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    { title: "Personalize your study space — Study Notes" }, { name: "description", content: "Optionally personalize Study Notes for your department, program and interests." },
    { property: "og:title", content: "Personalize your study space — Study Notes" }, { property: "og:description", content: "Optionally personalize Study Notes for your department, program and interests." },
  ] }),
  component: StudyProfilePage,
});

const WORKFLOW = [
  { label: "Record", icon: Mic, feature: "dashboard" }, { label: "Transcribe", icon: Sparkles, feature: "ai" }, { label: "AI notes", icon: BookOpen, feature: "library" },
  { label: "Flashcards", icon: Layers, feature: "flashcards" }, { label: "Quizzes", icon: Brain, feature: "quizzes" }, { label: "Study Pods", icon: Users, feature: "pods" },
];

function StudyProfilePage() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [department, setDepartment] = useState("");
  const [program, setProgram] = useState("");
  const [level, setLevel] = useState("");
  const [interests, setInterests] = useState("");

  useEffect(() => { if (!loading && !user) void navigate({ to: "/auth", replace: true }); }, [loading, user, navigate]);
  useEffect(() => {
    setDepartment(profile?.department ?? ""); setProgram(profile?.program ?? ""); setLevel(profile?.study_level ?? ""); setInterests(profile?.interests?.join(", ") ?? "");
  }, [profile]);

  async function finish(skipped: boolean) {
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").update({
      department: department.trim() || null, program: program.trim() || null, study_level: level.trim() || null,
      interests: parseInterests(interests), study_profile_completed: !skipped, study_profile_skipped: skipped,
    }).eq("id", user.id);
    setBusy(false);
    if (error) { toast.error("Couldn’t save your study profile", { description: error.message }); return; }
    await refreshProfile();
    toast.success(skipped ? "No problem — you can add this later in Settings" : "Your study space is personalized");
    const pendingPlan = takePendingPlan();
    if (pendingPlan) { void navigate({ to: "/billing", search: { signup_plan: pendingPlan }, replace: true }); return; }
    void navigate({ to: "/dashboard", replace: true });
  }

  return (
    <div className="min-h-screen bg-background px-4 py-6 sm:px-8">
      <header className="mx-auto max-w-5xl"><StudyNotesBrand /></header>
      <main className="mx-auto grid max-w-5xl gap-8 py-8 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
        <section className="text-center lg:text-left"><StudyMascot className="mx-auto size-32 lg:mx-0" pointing /><p className="mt-4 text-xs font-semibold uppercase text-brand-sky">A little personalization</p><h1 className="mt-2 text-3xl font-bold">Make Study Notes feel like yours.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">These optional details help surface relevant Study Pods. Skip anytime — you can edit everything later.</p>
          <div className="mt-7 rounded-3xl bg-card/55 p-4"><p className="mb-4 text-xs font-semibold uppercase text-muted-foreground">Your study workflow</p><div className="grid grid-cols-3 gap-2">{WORKFLOW.map(({ label, icon: Icon, feature }, index) => <div key={label} data-feature={feature} className="soft-surface workflow-step rounded-2xl bg-secondary/55 p-3 text-center" style={{ animationDelay: `${index * 70}ms` }}><Icon className="mx-auto size-4 text-primary" /><p className="mt-2 text-[11px] font-medium">{label}</p></div>)}</div></div>
        </section>
        <section className="surface rounded-3xl p-5 sm:p-7"><div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="department">Department</Label><Input id="department" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Computer Science" /></div>
          <div className="space-y-2"><Label htmlFor="program">Course / program</Label><Input id="program" value={program} onChange={(e) => setProgram(e.target.value)} placeholder="e.g. BSc Software Engineering" /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="level">Level / year</Label><Input id="level" value={level} onChange={(e) => setLevel(e.target.value)} placeholder="e.g. 200 Level" /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="interests">Areas of study or interests</Label><Input id="interests" value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="AI, anatomy, economics…" /><p className="text-xs text-muted-foreground">Separate interests with commas.</p></div>
        </div><div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><Button variant="ghost" className="min-h-11" disabled={busy} onClick={() => void finish(true)}>Skip for now</Button><Button size="lg" disabled={busy} onClick={() => void finish(false)}>{busy ? "Saving…" : "Personalize my space"}{!busy && <ArrowRight className="size-4" />}</Button></div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground"><Check className="size-3.5 text-brand-teal" />Optional, editable and never required to study.</p>
          <p className="mt-3 text-center text-xs text-muted-foreground"><Link to="/data-privacy" className="underline underline-offset-2">How my data is used</Link></p>
        </section>
      </main>
    </div>
  );
}
