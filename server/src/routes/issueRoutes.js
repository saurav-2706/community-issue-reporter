import { Router } from "express";
import {
  createIssue,
  getIssue,
  listIssues,
  updateIssueStatus
} from "../controllers/issueController.js";
import { authenticate, requireRole } from "../middleware/authenticate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/", asyncHandler(listIssues));
router.get("/:id", asyncHandler(getIssue));
router.post("/", authenticate, asyncHandler(createIssue));
router.patch(
  "/:id/status",
  authenticate,
  requireRole("admin"),
  asyncHandler(updateIssueStatus)
);

export default router;
