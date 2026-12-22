import assert from "node:assert/strict";
import test from "node:test";
import { authenticate, requireRole } from "../src/middleware/authenticate.js";

test("authentication rejects requests without a bearer token", async () => {
  const error = await new Promise((resolve) => {
    authenticate({ get: () => undefined }, {}, resolve);
  });
  assert.equal(error.status, 401);
});

test("role middleware only allows the requested role", () => {
  const admin = requireRole("admin");
  let nextCalled = false;
  admin({ user: { role: "admin" } }, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  let error;
  requireRole("admin")({ user: { role: "resident" } }, {}, (nextError) => {
    error = nextError;
  });
  assert.equal(error.status, 403);
});
