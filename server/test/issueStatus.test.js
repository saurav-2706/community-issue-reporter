import assert from "node:assert/strict";
import test from "node:test";
import {
  canTransitionIssueStatus,
  nextIssueStatuses
} from "../src/services/issueStatus.js";

test("issue statuses advance through the resolution lifecycle", () => {
  assert.equal(canTransitionIssueStatus("reported", "acknowledged"), true);
  assert.equal(canTransitionIssueStatus("acknowledged", "in_progress"), true);
  assert.equal(canTransitionIssueStatus("in_progress", "resolved"), true);
  assert.deepEqual(nextIssueStatuses("resolved"), []);
});

test("issue statuses cannot skip stages, repeat, or move backward", () => {
  assert.equal(canTransitionIssueStatus("reported", "in_progress"), false);
  assert.equal(canTransitionIssueStatus("reported", "reported"), false);
  assert.equal(canTransitionIssueStatus("acknowledged", "reported"), false);
  assert.equal(canTransitionIssueStatus("resolved", "reported"), false);
  assert.equal(canTransitionIssueStatus("unknown", "resolved"), false);
  assert.equal(canTransitionIssueStatus("toString", "resolved"), false);
});
