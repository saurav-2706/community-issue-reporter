import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import issueRoutes from "./routes/issueRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp({ clientOrigin = "http://localhost:5173" } = {}) {
  const app = express();

  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/issues", issueRoutes);
  app.use(errorHandler);

  return app;
}
