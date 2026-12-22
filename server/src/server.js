import "dotenv/config";
import { createApp } from "./app.js";
import { getJwtSecret } from "./middleware/authenticate.js";
import { connectToDatabase } from "./config/database.js";

const port = Number(process.env.PORT) || 5000;

try {
  getJwtSecret();
  await connectToDatabase(process.env.MONGODB_URI);
  const app = createApp({ clientOrigin: process.env.CLIENT_ORIGIN });
  app.listen(port, () => {
    console.log(`API server listening on port ${port}.`);
  });
} catch (error) {
  console.error("Server startup failed:", error);
  process.exitCode = 1;
}
