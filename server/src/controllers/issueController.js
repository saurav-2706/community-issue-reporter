import Issue, {
  ISSUE_CATEGORIES,
  ISSUE_STATUSES
} from "../models/Issue.js";
import { parseIssuePagination } from "../services/pagination.js";
import { canTransitionIssueStatus } from "../services/issueStatus.js";
import { HttpError } from "../utils/httpError.js";

function optionalCoordinate(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" && typeof value !== "number") return NaN;
  const coordinate = Number(value);
  return Number.isFinite(coordinate) ? coordinate : NaN;
}

function validPhotoUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function createIssue(request, response) {
  const body = request.body && typeof request.body === "object" ? request.body : {};
  const { title, description, category, address, photoUrl } = body;
  const cleanTitle = typeof title === "string" ? title.trim() : "";
  const cleanDescription = typeof description === "string" ? description.trim() : "";
  const cleanAddress = typeof address === "string" ? address.trim() : "";
  const latitude = optionalCoordinate(body.latitude);
  const longitude = optionalCoordinate(body.longitude);

  if (!cleanTitle || cleanTitle.length > 120) {
    throw new HttpError(400, "Title is required and must be 120 characters or fewer.");
  }
  if (!cleanDescription || cleanDescription.length > 5000) {
    throw new HttpError(400, "Description is required and must be 5000 characters or fewer.");
  }
  if (!ISSUE_CATEGORIES.includes(category)) {
    throw new HttpError(400, "Choose a valid issue category.");
  }
  if (!cleanAddress || cleanAddress.length > 300) {
    throw new HttpError(400, "Location is required and must be 300 characters or fewer.");
  }
  if ((latitude === null) !== (longitude === null)) {
    throw new HttpError(400, "Provide both latitude and longitude, or neither.");
  }
  if (
    Number.isNaN(latitude) ||
    Number.isNaN(longitude) ||
    (latitude !== null && (latitude < -90 || latitude > 90)) ||
    (longitude !== null && (longitude < -180 || longitude > 180))
  ) {
    throw new HttpError(400, "Coordinates are outside their valid ranges.");
  }
  if (photoUrl !== undefined && typeof photoUrl !== "string") {
    throw new HttpError(400, "Photo URL must be a string.");
  }
  const cleanPhotoUrl = typeof photoUrl === "string" ? photoUrl.trim() : "";
  if (cleanPhotoUrl.length > 2048 || !validPhotoUrl(cleanPhotoUrl)) {
    throw new HttpError(400, "Provide a valid HTTP or HTTPS photo URL.");
  }

  const issue = await Issue.create({
    title: cleanTitle,
    description: cleanDescription,
    category,
    location: {
      address: cleanAddress,
      ...(latitude !== null && {
        coordinates: { type: "Point", coordinates: [longitude, latitude] }
      })
    },
    photoUrl: cleanPhotoUrl || undefined,
    reporter: request.user.id,
    statusHistory: [{ status: "reported", changedBy: request.user.id }]
  });

  await issue.populate("reporter", "name");
  return response.status(201).json({ issue });
}

export async function listIssues(request, response) {
  const { page, limit, skip } = parseIssuePagination(request.query);
  const filter = {};

  if (request.query.status) {
    if (!ISSUE_STATUSES.includes(request.query.status)) {
      throw new HttpError(400, "Choose a valid status filter.");
    }
    filter.status = request.query.status;
  }
  if (request.query.category) {
    if (!ISSUE_CATEGORIES.includes(request.query.category)) {
      throw new HttpError(400, "Choose a valid category filter.");
    }
    filter.category = request.query.category;
  }
  if (typeof request.query.q === "string" && request.query.q.trim()) {
    const searchTerm = request.query.q.trim();
    if (searchTerm.length > 100) {
      throw new HttpError(400, "Search text must be 100 characters or fewer.");
    }
    const query = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
      { "location.address": { $regex: query, $options: "i" } }
    ];
  }

  const [issues, total] = await Promise.all([
    Issue.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("reporter", "name"),
    Issue.countDocuments(filter)
  ]);

  return response.json({ issues, page, limit, total });
}

export async function getIssue(request, response) {
  const issue = await Issue.findById(request.params.id).populate("reporter", "name");
  if (!issue) {
    throw new HttpError(404, "Issue not found.");
  }
  return response.json({ issue });
}

export async function updateIssueStatus(request, response) {
  const body = request.body && typeof request.body === "object" ? request.body : {};
  const { status, note } = body;

  if (!ISSUE_STATUSES.includes(status)) {
    throw new HttpError(400, "Choose a valid issue status.");
  }
  if (note !== undefined && typeof note !== "string") {
    throw new HttpError(400, "Progress note must be text.");
  }
  const cleanNote = typeof note === "string" ? note.trim() : "";
  if (cleanNote.length > 1000) {
    throw new HttpError(400, "Progress note must be 1000 characters or fewer.");
  }

  const currentIssue = await Issue.findById(request.params.id);
  if (!currentIssue) {
    throw new HttpError(404, "Issue not found.");
  }
  if (!canTransitionIssueStatus(currentIssue.status, status)) {
    throw new HttpError(409, `Cannot change an issue from ${currentIssue.status} to ${status}.`);
  }

  const issue = await Issue.findOneAndUpdate(
    { _id: currentIssue._id, status: currentIssue.status },
    {
      $set: { status },
      $push: {
        statusHistory: {
          status,
          note: cleanNote || undefined,
          changedBy: request.user.id
        }
      }
    },
    { new: true, runValidators: true }
  );
  if (!issue) {
    throw new HttpError(409, "This report was updated by another staff member. Reload and retry.");
  }

  await issue.populate([
    { path: "reporter", select: "name" },
    { path: "statusHistory.changedBy", select: "name" }
  ]);
  return response.json({ issue });
}
