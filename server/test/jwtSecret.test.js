import assert from "node:assert/strict";
import test from "node:test";
import { getJwtSecret } from "../src/middleware/authenticate.js";

test("JWT secret configuration must be non-empty and sufficiently long", () => {
  const originalSecret = process.env.JWT_SECRET;
  try {
    delete process.env.JWT_SECRET;
    assert.throws(() => getJwtSecret(), /at least 32 characters/);

    process.env.JWT_SECRET = "too-short";
    assert.throws(() => getJwtSecret(), /at least 32 characters/);

    process.env.JWT_SECRET = "0123456789abcdef0123456789abcdef";
    assert.equal(getJwtSecret(), process.env.JWT_SECRET);
  } finally {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});
