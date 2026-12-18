import { buildSections, type NoteSource } from "./ask-notes";

/** Map validated section refs back to the original transcript, preserving its whitespace. */
export function transcriptHighlights(note: NoteSource, refs: string[], maxSections = 80) {
  const text = note.transcript ?? "";
  const positions: number[] = [];
  let normalized = "";
  for (let i = 0; i < text.length; i++) {
    const char = text.charAt(i);
    if (/\s/.test(char)) {
      if (normalized && !normalized.endsWith(" ")) { normalized += " "; positions.push(i); }
    } else { normalized += char; positions.push(i); }
  }
  if (normalized.endsWith(" ")) { normalized = normalized.slice(0, -1); positions.pop(); }
  const summary = note.summary ? `Summary: ${note.summary}`.replace(/\s+/g, " ").trim() : "";
  const offset = summary ? summary.length + 1 : 0;
  const ranges: { start: number; end: number }[] = [];
  let cursor = 0;
  for (const section of buildSections([note], 900, maxSections)) {
    const start = Math.max(0, cursor - offset);
    const end = Math.min(normalized.length, cursor + section.text.length - offset);
    if (refs.includes(section.ref) && end > start) {
      const originalStart = positions[start];
      const originalEnd = positions[end - 1];
      if (originalStart !== undefined && originalEnd !== undefined) ranges.push({ start: originalStart, end: originalEnd + 1 });
    }
    cursor += section.text.length;
  }
  const parts: { text: string; highlighted: boolean }[] = [];
  let last = 0;
  for (const range of ranges) {
    if (range.start > last) parts.push({ text: text.slice(last, range.start), highlighted: false });
    parts.push({ text: text.slice(range.start, range.end), highlighted: true });
    last = range.end;
  }
  if (last < text.length) parts.push({ text: text.slice(last), highlighted: false });
  return parts;
}