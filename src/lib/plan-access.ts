import type { Tier } from "./tiers";

export interface PlanAccess {
  tier: string;
  tier_expires_at: string | null;
  trial_ends_at: string | null;
}

export function paidTier(profile: PlanAccess | null, now = Date.now()): Tier {
  if (profile?.tier_expires_at && Date.parse(profile.tier_expires_at) > now && (profile.tier === "Pro" || profile.tier === "Max")) return profile.tier;
  return "Free";
}

export function hasMaxTrial(profile: Pick<PlanAccess, "trial_ends_at"> | null, now = Date.now()): boolean {
  return Boolean(profile?.trial_ends_at && Date.parse(profile.trial_ends_at) > now);
}

export function effectiveTier(profile: PlanAccess | null, now = Date.now()): Tier {
  return hasMaxTrial(profile, now) ? "Max" : paidTier(profile, now);
}