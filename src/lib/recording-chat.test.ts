import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import {
  recordingChatInput,
  recordingChatContext,
  recordingChatAnswer,
  RECORDING_ONLY_SYSTEM,
} from "./recording-chat";

const id = "11111111-1111-4111-8111-111111111111";
const otherId = "22222222-2222-4222-8222-222222222222";
const note = {
  id,
  title: "Cell division",
  transcript: "[02:10] Mitosis produces two genetically identical daughter cells.",
  summary: null,
};
describe("recording conversation boundaries", () => {
  it("requires a valid selected recording on every request", () => {
    assert.equal(recordingChatInput.safeParse({ question: "Explain mitosis" }).success, false);
    assert.equal(
      recordingChatInput.safeParse({ noteId: id, question: "Explain mitosis" }).success,
      true,
    );
  });
  it("preserves follow-up context and the selected source", () => {
    const input = recordingChatInput.parse({
      noteId: id,
      question: "Explain that more simply",
      history: [
        { noteId: id, role: "user", content: "What is mitosis?" },
        { noteId: id, role: "assistant", content: "It produces two identical cells." },
      ],
    });
    const result = recordingChatContext(note, input);
    assert.ok(result.prompt.includes("What is mitosis?"));
    assert.ok(result.prompt.includes("[02:10]"));
    assert.ok(result.sections.every((s) => s.noteId === id));
  });
  it("rejects history or source belonging to another recording", () => {
    const input = recordingChatInput.parse({
      noteId: id,
      question: "Explain",
      history: [{ noteId: otherId, role: "user", content: "Another lecture" }],
    });
    assert.throws(() => recordingChatContext(note, input), /another recording/);
    assert.throws(() => recordingChatContext({ ...note, id: otherId }, input), /mismatch/);
  });
  it("rejects recordings without available study content", () => {
    assert.throws(
      () =>
        recordingChatContext(
          { ...note, transcript: null },
          recordingChatInput.parse({ noteId: id, question: "Explain" }),
        ),
      /no transcript/,
    );
  });
  it("returns only validated passages and original timestamps", () => {
    const { sections } = recordingChatContext(
      note,
      recordingChatInput.parse({ noteId: id, question: "Explain" }),
    );
    const answer = recordingChatAnswer(sections, {
      answer: "Mitosis produces identical cells.",
      covered: true,
      sources: ["S9.1", "S1.1"],
    });
    assert.equal(answer.sources.length, 1);
    assert.ok(answer.sources[0]?.excerpt.includes("[02:10]"));
    assert.equal(answer.sources[0]?.noteId, id);
  });
  it("explicitly reports missing information instead of accepting unsupported answers", () => {
    const { sections } = recordingChatContext(
      note,
      recordingChatInput.parse({ noteId: id, question: "Explain" }),
    );
    for (const covered of [true, false]) {
      assert.equal(
        recordingChatAnswer(sections, { answer: "Outside facts", covered, sources: ["S9.1"] })
          .answer,
        "That wasn't covered in this recording.",
      );
    }
  });
  it("rejects fabricated quotations", () => {
    const { sections } = recordingChatContext(
      note,
      recordingChatInput.parse({ noteId: id, question: "Explain" }),
    );
    assert.throws(
      () =>
        recordingChatAnswer(sections, {
          answer: 'The lecturer said "Mitosis makes four different cells".',
          covered: true,
          sources: ["S1.1"],
        }),
      /quotation/,
    );
  });
  it("rejects invented timestamps but keeps timestamps present in the transcript", () => {
    const { sections } = recordingChatContext(
      note,
      recordingChatInput.parse({ noteId: id, question: "When was mitosis discussed?" }),
    );
    assert.throws(
      () =>
        recordingChatAnswer(sections, {
          answer: "Mitosis was discussed at 09:45.",
          covered: true,
          sources: ["S1.1"],
        }),
      /timestamp/,
    );
    assert.equal(
      recordingChatAnswer(sections, {
        answer: "Mitosis was discussed at 02:10.",
        covered: true,
        sources: ["S1.1"],
      }).sources.length,
      1,
    );
  });
  it("keeps later transcript sections available instead of silently truncating the recording", () => {
    const long = {
      ...note,
      transcript: "word ".repeat(16000) + "The final section discusses mitosis.",
    };
    const { sections } = recordingChatContext(
      long,
      recordingChatInput.parse({ noteId: id, question: "What does the final section say?" }),
    );
    assert.ok(sections.length > 80);
    assert.ok(sections.at(-1)?.text.includes("final section"));
  });
  it("instructs all requests to ground explanations, examples and study actions", () => {
    assert.ok(RECORDING_ONLY_SYSTEM.includes("Never use outside knowledge or another recording"));
    assert.ok(RECORDING_ONLY_SYSTEM.includes("Never invent lecturer statements"));
  });
});
