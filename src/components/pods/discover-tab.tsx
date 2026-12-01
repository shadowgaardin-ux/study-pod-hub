import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Clock, Compass, Search, Sparkles, Ticket, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { StudyMascot } from "@/components/study-mascot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { rankSuggestedPods } from "@/lib/study-profile";

interface DiscoverPod { id: string; name: string; course_code: string; description: string | null; is_public: boolean; member_count: number; request_status: string | null; }

export function DiscoverTab({ suggestionsOnly = false }: { suggestionsOnly?: boolean }) {
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const pods = useQuery({ queryKey: ["discover-pods", search], queryFn: async (): Promise<DiscoverPod[]> => {
    const { data, error } = await supabase.rpc("discover_pods", search ? { _search: search } : {});
    if (error) throw error; return (data ?? []) as DiscoverPod[];
  } });
  const request = useMutation({ mutationFn: async (podId: string) => {
    const { data, error } = await supabase.rpc("request_pod_access", { _pod_id: podId }); if (error) throw error; return data as string;
  }, onSuccess: async (status) => { toast.success(status === "member" ? "You're in — pod joined" : "Request sent to the pod admins"); await queryClient.invalidateQueries(); }, onError: (error: Error) => toast.error(error.message) });

  async function joinByCode(event: React.FormEvent) {
    event.preventDefault(); setJoining(true);
    const { data, error } = await supabase.rpc("join_pod_by_code", { _invite_code: code.trim() }); setJoining(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Joined pod"); setCode(""); await queryClient.invalidateQueries();
    void navigate({ to: "/pod/$podId", params: { podId: data as string } });
  }

  const ranked = rankSuggestedPods(pods.data ?? [], { department: profile?.department ?? "", program: profile?.program ?? "", study_level: profile?.study_level ?? "", interests: profile?.interests ?? [] });
  const visible = suggestionsOnly ? ranked.slice(0, 3) : ranked;

  return <div className="space-y-5">
    {suggestionsOnly ? <div className="flex items-center gap-3"><span className="icon-chip size-10"><Sparkles className="size-5" /></span><div><h2 className="font-semibold">Pods Suggestions</h2><p className="text-xs text-muted-foreground">Public study communities matched to your optional study profile.</p></div></div> : <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
      <form onSubmit={(e) => { e.preventDefault(); setSearch(term.trim()); }} className="flex gap-2"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search pods by name or course code" className="pl-9" /></div><Button type="submit" variant="secondary">Search</Button></form>
      <form onSubmit={joinByCode} className="flex gap-2"><div className="relative"><Ticket className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="INVITE" maxLength={6} className="w-36 pl-9 font-mono tracking-[0.25em] uppercase" /></div><Button type="submit" disabled={joining || code.trim().length < 4}>{joining ? "Joining…" : "Join"}</Button></form>
    </div>}
    {pods.isLoading ? <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div> : pods.isError ? <div role="alert" className="rounded-2xl bg-destructive/10 p-5 text-sm text-destructive">Suggestions couldn’t load. Check your connection and try again.</div> : visible.length ? <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{visible.map((pod) => <Card key={pod.id} className="lift rounded-2xl bg-card/60"><CardContent className="flex h-full flex-col gap-3 pt-5"><div className="flex items-start justify-between gap-2"><div><h3 className="font-semibold">{pod.name}</h3>{pod.course_code ? <p className="mt-1 text-xs text-brand-sky">{pod.course_code}</p> : null}</div><Badge variant="secondary" className="gap-1"><Users className="size-3" />{pod.member_count}</Badge></div><p className="grow text-sm leading-6 text-muted-foreground">{pod.description || "A new study community ready for focused revision."}</p>{pod.request_status === "pending" ? <Button variant="outline" disabled><Clock className="size-4" />Request pending</Button> : <Button onClick={() => request.mutate(pod.id)} disabled={request.isPending} variant="outline">Request to join</Button>}</CardContent></Card>)}</div> : <div className="flex flex-col items-center rounded-3xl bg-secondary/30 px-5 py-8 text-center"><StudyMascot className="size-20" /><Compass className="mt-2 size-4 text-brand-sky" /><p className="mt-2 text-sm font-medium">No public pod suggestions yet</p><p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">Add your department and interests in Settings, or create a pod for your course.</p></div>}
  </div>;
}
