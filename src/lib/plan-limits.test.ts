import { describe, it } from "node:test";
import { strict as assert } from "node:assert";

import { planFor, UNLIMITED } from "./tiers";

void describe("pod plan allowances", () => {
  void it("allows Free members to create or join three pods", () => {
    assert.equal(planFor("Free").maxPods, 3);
    assert.ok(planFor("Free").features.includes("3 study pods"));
  });

  void it("keeps Pro at ten pods and Max unlimited", () => {
    assert.equal(planFor("Pro").maxPods, 10);
    assert.equal(planFor("Max").maxPods, UNLIMITED);
  });

  void it("uses the Free allowance for an expired or unknown plan", () => {
    assert.equal(planFor(null).maxPods, 3);
    assert.equal(planFor("Expired").maxPods, 3);
  });
});
