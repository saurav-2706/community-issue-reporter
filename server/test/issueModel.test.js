import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import Issue from "../src/models/Issue.js";

function createIssue(coordinates) {
  const userId = new mongoose.Types.ObjectId();
  return new Issue({
    title: "Broken streetlight",
    description: "The light is not working.",
    category: "Lighting",
    location: {
      address: "Main Street",
      ...(coordinates && { coordinates: { type: "Point", coordinates } })
    },
    reporter: userId,
    statusHistory: [{ status: "reported", changedBy: userId }]
  });
}

test("issue model accepts reports with or without coordinates", async () => {
  await createIssue().validate();
  await createIssue([-73.9857, 40.7484]).validate();
});

test("issue model rejects coordinates outside GeoJSON ranges", async () => {
  await assert.rejects(
    createIssue([-73.9857, 100]).validate(),
    (error) => error instanceof mongoose.Error.ValidationError
  );
});
