export type Tier = "Free" | "Pro" | "Max";

export interface TierPlan {
  tier: Tier;
  price: number;
  priceLabel: string;
  tagline: string;
  maxPods: number;
  maxNotes: number;
  maxFlashcards: number;
  /** Max saved recordings (notes with audio). */
  maxRecordings: number;
  /** Max minutes per recording before it auto-stops. */
  maxRecordingMinutes: number;
  /** Export formats available on this plan. */
  exports: ("txt" | "pdf")[];
  features: string[];
  recommended?: boolean;
}

export const UNLIMITED = Number.POSITIVE_INFINITY;

export const TIER_PLANS: Record<Tier, TierPlan> = {
  Free: {
    tier: "Free",
    price: 0,
    priceLabel: "₦0",
    tagline: "Everything you need to try a study pod.",
    maxPods: 3,
    maxNotes: 10,
    maxFlashcards: 50,
    maxRecordings: 20,
    maxRecordingMinutes: 30,
    exports: ["txt"],
    features: [
      "3 study pods",
      "10 lecture notes",
      "50 flashcards",
      "20 recordings · 30 min each",
      "Export notes as TXT",
      "Pod chat & shared decks",
    ],
  },
  Pro: {
    tier: "Pro",
    price: 1500,
    priceLabel: "₦1,500",
    tagline: "Your focused, all-course study studio.",
    maxPods: 10,
    maxNotes: 200,
    maxFlashcards: 2000,
    maxRecordings: 200,
    maxRecordingMinutes: 120,
    exports: ["txt", "pdf"],
    recommended: true,
    features: [
      "10 study pods",
      "200 lecture notes",
      "2,000 flashcards",
      "200 recordings · 2 hours each",
      "Export notes as TXT & PDF",
      "Audio uploads up to 50MB",
      "AI practice quizzes",
    ],
  },
  Max: {
    tier: "Max",
    price: 3000,
    priceLabel: "₦3,000",
    tagline: "The complete study experience. More room, fewer limits.",
    maxPods: UNLIMITED,
    maxNotes: UNLIMITED,
    maxFlashcards: UNLIMITED,
    maxRecordings: UNLIMITED,
    maxRecordingMinutes: 300,
    exports: ["txt", "pdf"],
    features: [
      "Unlimited study pods",
      "Unlimited notes & flashcards",
      "Unlimited recordings · 5 hours each",
      "All export formats",
      "AI transcription & summaries",
      "Course flashcards & practice quizzes",
      "Ask My Notes with source references",
    ],
  },
};

export const TIER_ORDER: Tier[] = ["Free", "Pro", "Max"];

export function planFor(tier: string | null | undefined): TierPlan {
  return TIER_PLANS[(tier as Tier) ?? "Free"] ?? TIER_PLANS.Free;
}

export function limitLabel(value: number): string {
  return value === UNLIMITED ? "Unlimited" : value.toLocaleString();
}

export interface SemesterPass {
  name: string;
  months: number;
  price: number;
  priceLabel: string;
  perMonthLabel: string;
  saveLabel: string;
  tier: Tier;
}

/** Discounted one-off pass for a full semester of Pro. */
export const SEMESTER_PASS: SemesterPass = {
  name: "Semester Pass",
  months: 3,
  price: 3600,
  priceLabel: "₦3,600",
  perMonthLabel: "₦1,200/mo",
  saveLabel: "save ₦900",
  tier: "Pro",
};

export const MAX_SEMESTER_PASS: SemesterPass = {
  name: "Max Semester Pass",
  months: 3,
  price: 7200,
  priceLabel: "₦7,200",
  perMonthLabel: "₦2,400/mo",
  saveLabel: "save ₦1,800",
  tier: "Max",
};

export type BillingCycle = "monthly" | "semester";
