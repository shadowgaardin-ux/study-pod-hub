import { describe, expect, it } from "vitest";
import { notificationPreferences, parseInterests, rankSuggestedPods } from "./study-profile";

describe("study profile", () => {
  it("cleans and limits optional interests", () => {
    expect(parseInterests(" Biology, AI, biology, , Chemistry ")).toEqual(["Biology", "AI", "Chemistry"]);
  });

  it("uses safe notification defaults for missing values", () => {
    expect(notificationPreferences({ studyReminders: false })).toEqual({ studyReminders: false, practiceReminders: true, podNotifications: true });
  });

  it("preserves each disabled notification choice and ignores malformed values", () => {
    expect(notificationPreferences({ studyReminders: false, practiceReminders: false, podNotifications: false })).toEqual({ studyReminders: false, practiceReminders: false, podNotifications: false });
    expect(notificationPreferences({ studyReminders: "false", practiceReminders: null, podNotifications: 0 })).toEqual({ studyReminders: true, practiceReminders: true, podNotifications: true });
  });

  it("prioritizes matching pods without hiding other public suggestions", () => {
    const pods = [
      { id: "general", name: "General study", course_code: null, description: null },
      { id: "medicine", name: "Medicine 200", course_code: "MED201", description: "Anatomy revision" },
    ];
    expect(rankSuggestedPods(pods, { department: "Medicine", interests: ["Anatomy"] }).map((pod) => pod.id)).toEqual(["medicine", "general"]);
  });
});
