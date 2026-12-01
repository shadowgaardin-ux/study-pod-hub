import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bell, BookOpen, CircleHelp, Database, LogOut, Mail, Moon, Palette, Settings as SettingsIcon, ShieldCheck, Sun, Trash2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useTheme, type Theme } from "@/hooks/use-theme";
import { supabase } from "@/integrations/supabase/client";
import { initials } from "@/lib/queries";
import { notificationPreferences, parseInterests, type NotificationPreferences } from "@/lib/study-profile";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    { title: "Settings — Study Notes" }, { name: "description", content: "Manage your study profile, appearance, notifications, privacy and support." },
    { property: "og:title", content: "Settings — Study Notes" }, { property: "og:description", content: "Manage your study profile, appearance, notifications, privacy and support." },
  ] }),
  component: SettingsPage,
});

function SettingsSection({ icon: Icon, title, description, children }: { icon: typeof UserRound; title: string; description: string; children: React.ReactNode }) {
  return <Card className="overflow-hidden rounded-3xl bg-card/60"><CardHeader><div className="flex items-center gap-3"><span className="icon-chip size-10"><Icon className="size-5" /></span><div><CardTitle className="text-lg">{title}</CardTitle><CardDescription className="mt-1">{description}</CardDescription></div></div></CardHeader><CardContent>{children}</CardContent></Card>;
}

function SettingsPage() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { theme, setTheme, reducedMotion, setReducedMotion } = useTheme();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [department, setDepartment] = useState("");
  const [program, setProgram] = useState("");
  const [level, setLevel] = useState("");
  const [interests, setInterests] = useState("");
  const [notifications, setNotifications] = useState<NotificationPreferences>(notificationPreferences(null));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name ?? ""); setAvatarUrl(profile?.avatar_url ?? "");
    setDepartment(profile?.department ?? ""); setProgram(profile?.program ?? ""); setLevel(profile?.study_level ?? ""); setInterests(profile?.interests?.join(", ") ?? "");
    setNotifications(notificationPreferences(profile?.notification_preferences));
  }, [profile]);

  async function saveProfile(event?: React.FormEvent) {
    event?.preventDefault(); if (!user) return; setBusy(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName.trim(), avatar_url: avatarUrl.trim() || null, department: department.trim() || null, program: program.trim() || null, study_level: level.trim() || null, interests: parseInterests(interests), study_profile_completed: true, study_profile_skipped: false }).eq("id", user.id);
    setBusy(false); if (error) { toast.error(error.message); return; }
    await refreshProfile(); toast.success("Profile and study preferences saved");
  }

  async function updateNotification(key: keyof NotificationPreferences, checked: boolean) {
    if (!user) return;
    const next = { ...notifications, [key]: checked }; setNotifications(next);
    const { error } = await supabase.from("profiles").update({ notification_preferences: next }).eq("id", user.id);
    if (error) { setNotifications(notifications); toast.error("Notification preference couldn’t be saved"); return; }
    toast.success("Notification preference saved");
  }

  const supportLink = (subject: string) => `mailto:shadowgaardin@gmail.com?subject=${encodeURIComponent(subject)}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader icon={SettingsIcon} eyebrow="Make it yours" title="Settings" description="Your account, study preferences and support — all in one place." />
      <SettingsSection icon={UserRound} title="Account" description="Your Google account and personal profile.">
        <form onSubmit={saveProfile} className="space-y-5">
          <div className="flex items-center gap-4 rounded-2xl bg-secondary/45 p-4"><Avatar className="size-14 ring-2 ring-primary/25"><AvatarImage src={avatarUrl || undefined} /><AvatarFallback>{initials(fullName || user?.email)}</AvatarFallback></Avatar><div className="min-w-0"><p className="truncate font-semibold">{fullName || "Student"}</p><p className="truncate text-sm text-muted-foreground">{user?.email}</p><p className="mt-1 text-xs text-brand-teal">Google account connected</p></div></div>
          <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="full-name">Full name</Label><Input id="full-name" value={fullName} onChange={(e) => setFullName(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="avatar">Avatar URL</Label><Input id="avatar" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://…" /></div></div>
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save account details"}</Button>
        </form>
      </SettingsSection>

      <SettingsSection icon={BookOpen} title="Study preferences" description="Used to personalize your dashboard and pod suggestions.">
        <form onSubmit={saveProfile} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="department">Department</Label><Input id="department" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Computer Science" /></div><div className="space-y-2"><Label htmlFor="program">Course / program</Label><Input id="program" value={program} onChange={(e) => setProgram(e.target.value)} placeholder="BSc Software Engineering" /></div><div className="space-y-2"><Label htmlFor="level">Level / year</Label><Input id="level" value={level} onChange={(e) => setLevel(e.target.value)} placeholder="200 Level" /></div><div className="space-y-2"><Label htmlFor="interests">Interests</Label><Input id="interests" value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="AI, design, research" /></div></div><Button type="submit" disabled={busy}>Save study preferences</Button></form>
      </SettingsSection>

      <SettingsSection icon={Palette} title="Appearance" description="Choose the surface and motion that feel comfortable.">
        <div className="grid grid-cols-3 gap-2">{([{ id: "light", label: "Light", icon: Sun }, { id: "soft", label: "Soft colour", icon: Palette }, { id: "dark", label: "Dark", icon: Moon }] as { id: Theme; label: string; icon: typeof Sun }[]).map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setTheme(id)} aria-pressed={theme === id} className={cn("flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border text-sm font-medium transition-all", theme === id ? "border-primary bg-accent text-accent-foreground shadow-glow" : "border-border bg-secondary/35 text-muted-foreground hover:bg-secondary")}><Icon className="size-5" />{label}</button>)}</div>
        <div className="mt-5 flex items-center justify-between gap-4"><div><Label htmlFor="reduced-motion">Reduced motion</Label><p className="mt-1 text-xs text-muted-foreground">Minimize animations and transitions across Study Notes.</p></div><Switch id="reduced-motion" checked={reducedMotion} onCheckedChange={setReducedMotion} /></div>
      </SettingsSection>

      <SettingsSection icon={Bell} title="Notifications" description="Choose which study updates you want to receive.">
        <div className="space-y-4">{([{ key: "studyReminders", title: "Study reminders", text: "Gentle reminders to return to your lectures." }, { key: "practiceReminders", title: "Quiz & flashcard reminders", text: "Keep review sessions and due cards on your radar." }, { key: "podNotifications", title: "Pod notifications", text: "Updates from your collaborative Study Pods." }] as { key: keyof NotificationPreferences; title: string; text: string }[]).map((item) => <div key={item.key} className="flex items-center justify-between gap-4 rounded-2xl bg-secondary/35 p-4"><div><Label htmlFor={item.key}>{item.title}</Label><p className="mt-1 text-xs text-muted-foreground">{item.text}</p></div><Switch id={item.key} checked={notifications[item.key]} onCheckedChange={(checked) => void updateNotification(item.key, checked)} /></div>)}</div>
      </SettingsSection>

      <SettingsSection icon={ShieldCheck} title="Privacy & security" description="Understand your data and find your privacy controls.">
        <div className="grid gap-2 sm:grid-cols-3">{[{ to: "/privacy", label: "Privacy Policy", icon: ShieldCheck }, { to: "/terms", label: "Terms of Service", icon: BookOpen }, { to: "/data-privacy", label: "Your data", icon: Database }].map(({ to, label, icon: Icon }) => <Button key={to} asChild variant="outline" className="h-auto min-h-14 justify-start whitespace-normal"><Link to={to}><Icon className="size-4" />{label}</Link></Button>)}</div>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">Private lectures remain visible only to you unless you share them. Use your Library to open, export or delete your saved notes.</p>
      </SettingsSection>

      <SettingsSection icon={CircleHelp} title="Support" description="Answers and a direct way to reach the Study Notes team.">
        <div className="space-y-3"><details className="rounded-2xl bg-secondary/35 p-4"><summary className="cursor-pointer text-sm font-medium">Where are my recordings?</summary><p className="mt-2 text-sm text-muted-foreground">Open My Library from the menu. Recordings stay private unless you share them with a pod.</p></details><details className="rounded-2xl bg-secondary/35 p-4"><summary className="cursor-pointer text-sm font-medium">Can I replay the app tour?</summary><p className="mt-2 text-sm text-muted-foreground">Yes. Choose Help in the top bar, then Replay tour.</p></details><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><a href={supportLink("Study Notes support")}><Mail className="size-4" />Contact support</a></Button><Button asChild variant="ghost"><a href={supportLink("Study Notes problem report")}><CircleHelp className="size-4" />Report a problem</a></Button></div></div>
      </SettingsSection>

      <SettingsSection icon={LogOut} title="Account actions" description="Sign out or request account deletion.">
        <div className="flex flex-wrap gap-3"><Button variant="outline" onClick={() => { void signOut().then(() => navigate({ to: "/auth", replace: true })); }}><LogOut className="size-4" />Sign out</Button><Button asChild variant="ghost" className="text-destructive"><a href={supportLink("Study Notes account deletion request")}><Trash2 className="size-4" />Request account deletion</a></Button></div><p className="mt-3 text-xs leading-5 text-muted-foreground">Deletion requests are handled through support so your identity and data can be verified safely.</p>
      </SettingsSection>
    </div>
  );
}
