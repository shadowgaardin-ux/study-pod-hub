export interface StudyProfileValues {
  department: string;
  program: string;
  study_level: string;
  interests: string[];
}

export interface NotificationPreferences {
  studyReminders: boolean;
  practiceReminders: boolean;
  podNotifications: boolean;
}

export const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  studyReminders: true,
  practiceReminders: true,
  podNotifications: true,
};

export function parseInterests(value: string): string[] {
  const interests = new Map<string, string>();
  for (const item of value.split(",")) {
    const interest = item.trim();
    if (interest && !interests.has(interest.toLowerCase())) {
      interests.set(interest.toLowerCase(), interest);
    }
  }
  return [...interests.values()].slice(0, 8);
}

export function notificationPreferences(value: unknown): NotificationPreferences {
  if (!value || typeof value !== "object") return DEFAULT_NOTIFICATIONS;
  const input = value as Record<string, unknown>;
  return {
    studyReminders: typeof input["studyReminders"] === "boolean" ? input["studyReminders"] : true,
    practiceReminders: typeof input["practiceReminders"] === "boolean" ? input["practiceReminders"] : true,
    podNotifications: typeof input["podNotifications"] === "boolean" ? input["podNotifications"] : true,
  };
}

interface SuggestedPod {
  id: string;
  name: string;
  course_code: string | null;
  description: string | null;
}

/** Presentation-only ranking over pods the existing discovery RPC already permits. */
export function rankSuggestedPods<T extends SuggestedPod>(pods: T[], profile: Partial<StudyProfileValues>): T[] {
  const terms = [profile.department, profile.program, profile.study_level, ...(profile.interests ?? [])]
    .filter((value): value is string => Boolean(value?.trim()))
    .map((value) => value.trim().toLowerCase());
  if (!terms.length) return pods;
  return pods
    .map((pod, index) => {
      const haystack = `${pod.name} ${pod.course_code ?? ""} ${pod.description ?? ""}`.toLowerCase();
      const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
      return { pod, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ pod }) => pod);
}
