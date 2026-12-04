import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { combineCourseNotes } from "./export-note";

describe("course exports", () => {
  it("includes the actual transcript, summary and lecture labels from every course note", () => {
    const note = combineCourseNotes([
      { title: "Cell energy", transcript: "ATP transfers energy.", summary: "Energy carriers", semester: "Autumn", course: "Biology", created_at: "2026-12-04T00:00:00Z" },
      { title: "Genetics", transcript: "DNA stores information.", summary: null, semester: "Autumn", course: "Biology", created_at: "2026-12-03T00:00:00Z" },
    ], "Biology · Autumn");
    assert.equal(note.title, "Biology · Autumn");
    assert.equal(note.transcript, "Cell energy\n\nAutumn · Biology\n\nATP transfers energy.\n\nSummary\nEnergy carriers\n\n──────────\n\nGenetics\n\nAutumn · Biology\n\nDNA stores information.");
    assert.equal(note.summary, null);
  });
});