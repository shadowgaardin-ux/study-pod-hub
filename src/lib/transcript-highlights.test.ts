import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { transcriptHighlights } from "./transcript-highlights";

describe("selected recording transcript citations", () => {
  it("highlights the cited transcript section and preserves original whitespace", () => {
    const transcript = "Mitosis  creates\n two identical cells.";
    const parts = transcriptHighlights({ id: "a", title: "Biology", transcript, summary: null }, ["S1.1"]);
    assert.equal(parts.map((p) => p.text).join(""), transcript);
    assert.equal(parts.filter((p) => p.highlighted).map((p) => p.text).join(""), transcript);
  });
  it("maps a later section after a summary to the correct transcript passage", () => {
    const parts = transcriptHighlights({ id: "a", title: "Biology", transcript: "x".repeat(890) + "Mitosis", summary: "Brief" }, ["S1.2"]);
    assert.equal(parts.filter((p) => p.highlighted).map((p) => p.text).join(""), "x".repeat(5) + "Mitosis");
  });
  it("never highlights invalid or another note's section refs", () => {
    const parts = transcriptHighlights({ id: "a", title: "Biology", transcript: "Mitosis", summary: null }, ["S2.1", "S1.99"]);
    assert.equal(parts.some((p) => p.highlighted), false);
  });
  it("does not mark transcript text for a summary-only citation", () => {
    const parts = transcriptHighlights({ id: "a", title: "Biology", transcript: "Mitosis", summary: "s".repeat(900) }, ["S1.1"]);
    assert.equal(parts.some((p) => p.highlighted), false);
  });
});