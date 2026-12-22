import assert from "node:assert/strict";
import test from "node:test";
import { parseIssuePagination } from "../src/services/pagination.js";

test("issue pagination applies defaults and calculates offsets", () => {
  assert.deepEqual(parseIssuePagination({}), { page: 1, limit: 10, skip: 0 });
  assert.deepEqual(
    parseIssuePagination({ page: "3", limit: "20" }),
    { page: 3, limit: 20, skip: 40 }
  );
});

test("issue pagination caps page size and rejects invalid or costly offsets", () => {
  assert.deepEqual(
    parseIssuePagination({ page: "2", limit: "100" }),
    { page: 2, limit: 50, skip: 50 }
  );
  assert.throws(() => parseIssuePagination({ page: "1002" }), { status: 400 });
  assert.throws(() => parseIssuePagination({ page: "1.5" }), { status: 400 });
  assert.throws(() => parseIssuePagination({ limit: ["10", "20"] }), { status: 400 });
});
