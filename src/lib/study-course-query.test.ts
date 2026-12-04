import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { createClient } from "@supabase/supabase-js";

describe("course practice array filters", () => {
  it("serializes empty-array exclusion as a valid Postgres literal", async () => {
    let requestUrl = "";
    const client = createClient("https://example.invalid", "test-publishable-key", {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: async (input) => {
        requestUrl = String(input);
        return new Response("[]", { headers: { "Content-Type": "application/json" } });
      } },
    });
    const { error } = await client.from("flashcards").select("id").filter("source_note_ids", "neq", "{}");
    assert.equal(error, null);
    assert.equal(new URL(requestUrl).searchParams.get("source_note_ids"), "neq.{}");
  });
});