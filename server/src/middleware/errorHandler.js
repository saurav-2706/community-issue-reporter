import mongoose from "mongoose";
import { HttpError } from "../utils/httpError.js";

export function errorHandler(error, _request, response, _next) {
  if (error instanceof HttpError) {
    return response.status(error.status).json({ error: error.message });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return response.status(400).json({ error: "Submitted data is invalid." });
  }

  if (error instanceof mongoose.Error.CastError) {
    return response.status(400).json({ error: "Invalid resource identifier." });
  }

  if (error.code === 11000) {
    return response.status(409).json({ error: "A record with these details already exists." });
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return response.status(400).json({ error: "Request body must contain valid JSON." });
  }

  console.error("Unhandled request error:", error);
  return response.status(500).json({ error: "An unexpected error occurred." });
}
