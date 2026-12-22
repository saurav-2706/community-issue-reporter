import { HttpError } from "../utils/httpError.js";

const MAX_OFFSET = 10000;

function parsePositiveInteger(value, name, defaultValue) {
  if (value === undefined) return defaultValue;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new HttpError(400, `${name} must be a positive whole number.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) {
    throw new HttpError(400, `${name} is too large.`);
  }
  return parsed;
}

export function parseIssuePagination(query) {
  const requestedPage = parsePositiveInteger(query.page, "page", 1);
  const limit = Math.min(50, parsePositiveInteger(query.limit, "limit", 10));
  const maxPage = Math.floor(MAX_OFFSET / limit) + 1;
  if (requestedPage > maxPage) {
    throw new HttpError(400, `page cannot exceed ${maxPage} for this page size.`);
  }

  return {
    page: requestedPage,
    limit,
    skip: (requestedPage - 1) * limit
  };
}
