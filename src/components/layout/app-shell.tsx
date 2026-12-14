import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { CreditCard, LayoutDashboard, LogOut, Library, Menu, Settings, Sparkles, UserRound, Users } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { StudyNotesBrand } from "@/components/study-notes-brand";
import { GlobalSearch } from "@/components/dashboard/global-search";
import { HelpMenu, TourProvider } from "@/components/onboarding/onboarding-tour";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/hooks/use-auth";
import { initials } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { hasMaxTrial, needsTrialUpgrade } from "@/lib/plan-access";

const NAV = [
  { to: "/dashboard", hash: "", label: "Dashboard", icon: LayoutDashboard, tour: "nav-dashboard" },
  { to: "/dashboard", hash: "library", label: "My Library", icon: Library, tour: "nav-library" },
  { to: "/pods", hash: "", label: "Study Pods", icon: Users, tour: "nav-pods" },
  { to: "/billing", hash: "", label: "Billing & Plans", icon: CreditCard, tour: "nav-billing" },
] as const;

const MOBILE_NAV = [
  { to: "/dashboard", hash: "", label: "Home", icon: LayoutDashboard },
  { to: "/dashboard", hash: "library", label: "Library", icon: Library },
  { to: "/pods", hash: "", label: "Pods", icon: Users },
  { to: "/dashboard", hash: "assistant", label: "AI", icon: Sparkles, tour: "nav-assistant" },
  { to: "/settings", hash: "", label: "Profile", icon: UserRound },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const planLabel = hasMaxTrial(profile) ? "Max trial" : `${profile?.tier ?? "Free"} plan`;
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const hash = useRouterState({ select: (state) => state.location.hash });
  useEffect(() => setMobileOpen(false), [pathname, hash]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  const currentPage = pathname.startsWith("/pod/") ? "Pod workspace" : pathname === "/settings" ? "Settings" : hash === "library" ? "My Library" : hash === "assistant" ? "AI Assistant" : NAV.find((item) => item.to === pathname && item.hash === hash)?.label ?? "Dashboard";

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out");
    void navigate({ to: "/auth", replace: true });
  }

  const nav = (
    <nav className="flex min-h-0 flex-1 flex-col gap-1.5 px-4 py-5" aria-label="Main navigation">
      <p className="mb-2 px-3 text-[11px] font-semibold uppercase text-muted-foreground">Study space</p>
      {NAV.map(({ to, hash: targetHash, label, icon: Icon, tour }) => {
        const active = (pathname === to && hash === targetHash) || (to === "/pods" && pathname.startsWith("/pod/"));
        return (
          <Link key={label} to={to} hash={targetHash} data-active={active} data-feature={targetHash === "library" ? "library" : to === "/pods" ? "pods" : to === "/billing" ? "billing" : "dashboard"} data-tour={tour} aria-current={active ? "page" : undefined} onClick={() => setMobileOpen(false)} className={cn("group relative flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200", active ? "bg-gradient-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:translate-x-0.5 hover:bg-secondary/80 hover:text-foreground")}>
            <Icon className="size-4 transition-colors group-hover:text-brand-sky" />{label}
          </Link>
        );
      })}
      <p className="mb-1 mt-6 px-3 text-[11px] font-semibold uppercase text-muted-foreground">Account</p>
      <Link to="/settings" onClick={() => setMobileOpen(false)} className={cn("flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium", pathname === "/settings" ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground")}><Settings className="size-4" />Settings & profile</Link>
      <div className="mt-auto pt-5">
        <Button variant="ghost" onClick={handleSignOut} className="w-full justify-start gap-3 text-muted-foreground"><LogOut className="size-4" />Log out</Button>
      </div>
      <div className="mt-3 flex min-w-0 items-center gap-3 rounded-2xl bg-secondary/50 p-3">
        <Avatar className="size-9 shrink-0 ring-2 ring-primary/30"><AvatarImage src={profile?.avatar_url ?? undefined} alt="" /><AvatarFallback>{initials(profile?.full_name || user?.email)}</AvatarFallback></Avatar>
        <div className="min-w-0"><p className="truncate text-sm font-semibold">{profile?.full_name || "Student"}</p><p className="text-xs text-muted-foreground">{planLabel}</p></div>
      </div>
    </nav>
  );

  const brand = <Link to="/dashboard" className="flex h-20 shrink-0 items-center border-b border-sidebar-border px-6" aria-label="Study Notes dashboard"><StudyNotesBrand /></Link>;

  return (
    <TourProvider>
      <div data-membership={profile?.tier ?? "Free"} className="min-h-screen bg-background">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar bg-[image:radial-gradient(ellipse_80%_30%_at_0%_0%,var(--ambient-1),transparent)] lg:flex">{brand}{nav}</aside>
        <div className="min-w-0 lg:pl-64">
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-border/70 glass px-4 sm:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-5">
              <Popover open={mobileOpen} onOpenChange={setMobileOpen}>
                <PopoverTrigger asChild><Button variant="ghost" size="icon" className="shrink-0 lg:hidden" aria-label="Open navigation"><Menu className="size-5" /></Button></PopoverTrigger>
                {mobileOpen ? <PopoverContent align="start" side="bottom" sideOffset={8} collisionPadding={12} aria-label="Navigation" className="w-72 max-w-[calc(100vw-24px)] overflow-y-auto rounded-2xl bg-sidebar p-0 shadow-lift lg:hidden" style={{ maxHeight: "min(var(--radix-popover-content-available-height), calc(100dvh - 180px))" }}><div className="flex min-h-0 flex-col">{brand}{nav}</div></PopoverContent> : null}
              </Popover>
              <div className="hidden shrink-0 items-center gap-2 text-sm xl:flex"><span className="text-muted-foreground">Study Notes</span><span className="text-muted-foreground" aria-hidden> / </span><span className="font-semibold">{currentPage}</span></div>
              <div className="min-w-0"><GlobalSearch /></div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="soft" className="membership-badge hidden gap-1.5 sm:inline-flex">{profile?.tier !== "Free" ? <Sparkles className="size-3" /> : null}{planLabel}</Badge>
              <HelpMenu /><ThemeToggle />
              <Button asChild variant="ghost" size="icon" aria-label="Settings" className="hidden sm:inline-flex"><Link to="/settings"><Settings className="size-5" /></Link></Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="rounded-full" aria-label="Account menu"><Avatar className="size-8"><AvatarImage src={profile?.avatar_url ?? undefined} alt="" /><AvatarFallback>{initials(profile?.full_name || user?.email)}</AvatarFallback></Avatar></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel><p className="truncate text-sm font-medium">{profile?.full_name || "Student"}</p><p className="truncate text-xs font-normal text-muted-foreground">{user?.email}</p></DropdownMenuLabel><DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to="/settings">Settings & profile</Link></DropdownMenuItem><DropdownMenuItem asChild><Link to="/billing">Billing</Link></DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem onSelect={() => void handleSignOut()}>Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="mx-auto max-w-[1440px] px-4 pb-28 pt-6 sm:px-8 sm:pt-8 lg:pb-10">
            {needsTrialUpgrade(profile) ? (
              <section role="status" aria-label="Trial ended" data-feature="billing" className="mb-6 flex flex-col gap-4 border-l-4 border-primary bg-accent/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="icon-chip size-10 shrink-0"><Sparkles className="size-5" /></span>
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-foreground">Your three-day Max trial has ended</h2>
                    <p className="mt-1 text-sm text-muted-foreground">You’re now on Free. Your saved notes and recordings are safe. Choose Pro, Max or a Semester Pass to keep going with more.</p>
                  </div>
                </div>
                <Button asChild className="shrink-0"><Link to="/billing"><CreditCard className="size-4" />View upgrade plans</Link></Button>
              </section>
            ) : null}
            {children}
          </main>
        </div>
        <nav className="glass fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-2xl border border-border/70 p-1.5 shadow-lift lg:hidden" aria-label="Mobile navigation">
          {MOBILE_NAV.map(({ to, hash: targetHash, label, icon: Icon, ...item }) => {
            const active = (pathname === to && hash === targetHash) || (to === "/pods" && pathname.startsWith("/pod/"));
            return <Link key={label} to={to} hash={targetHash} data-active={active} data-feature={targetHash === "library" ? "library" : targetHash === "assistant" ? "ai" : to === "/pods" ? "pods" : "dashboard"} data-tour={"tour" in item ? item.tour : undefined} aria-current={active ? "page" : undefined} className={cn("flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition-all", active ? "bg-accent text-accent-foreground shadow-sm" : "text-muted-foreground")}><Icon className="size-4" />{label}</Link>;
          })}
        </nav>
      </div>
    </TourProvider>
  );
}
