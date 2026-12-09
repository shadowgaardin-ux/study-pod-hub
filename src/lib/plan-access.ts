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

export function needsTrialUpgrade(profile: { trial_ends_at: string | null; paid_tier: Tier } | null, now = Date.now()): boolean {
  if (!profile?.trial_ends_at || profile.paid_tier !== "Free") return false;
  const expiry = Date.parse(profile.trial_ends_at);
  return Number.isFinite(expiry) && expiry <= now;
}

export function effectiveTier(profile: PlanAccess | null, now = Date.now()): Tier {
  return hasMaxTrial(profile, now) ? "Max" : paidTier(profile, now);
}