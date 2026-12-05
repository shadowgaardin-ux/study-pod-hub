import { useQueryClient } from "@tanstack/react-query";
import type { Session, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";
import type { Tier } from "@/lib/tiers";
import { effectiveTier, paidTier } from "@/lib/plan-access";

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  tier: Tier;
  tier_expires_at: string | null;
  trial_ends_at: string | null;
  paid_tier: Tier;
  created_at: string;
  department: string | null;
  program: string | null;
  study_level: string | null;
  interests: string[];
  study_profile_completed: boolean;
  study_profile_skipped: boolean;
  notification_preferences: unknown;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
  signOut: async () => {},
});

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  const profile = (data as Profile) ?? null;
  return profile ? { ...profile, paid_tier: paidTier(profile), tier: effectiveTier(profile) } : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Re-read at entitlement expiry, including tabs reopened after sleeping.
  useEffect(() => {
    if (!session?.user || !profile) return;
    const userId = session.user.id;
    const refresh = () => { void fetchProfile(userId).then(setProfile); };
    const nextExpiry = [profile.trial_ends_at, profile.tier_expires_at]
      .filter((date): date is string => Boolean(date))
      .map(Date.parse).filter((date) => date > Date.now()).sort((a, b) => a - b)[0];
    const timer = nextExpiry ? setTimeout(refresh, Math.min(nextExpiry - Date.now() + 50, 2147483647)) : undefined;
    window.addEventListener("focus", refresh);
    return () => { clearTimeout(timer); window.removeEventListener("focus", refresh); };
  }, [session?.user.id, profile]);

  useEffect(() => {
    let active = true;

    const { data: sub } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (event === "SIGNED_OUT") {
        setProfile(null);
        queryClient.clear();
      }
      if (nextSession?.user) {
        // Deferred: never call other Supabase APIs inside the callback.
        setTimeout(() => {
          void fetchProfile(nextSession.user.id).then((p) => active && setProfile(p));
        }, 0);
      }
    });

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session?.user) {
        const p = await fetchProfile(data.session.user.id);
        if (active) setProfile(p);
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      refreshProfile: async () => {
        if (!session?.user) return;
        setProfile(await fetchProfile(session.user.id));
      },
      signOut: async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
        await supabase.auth.signOut();
      },
    }),
    [session, profile, loading, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
