import mongoose from "mongoose";

export async function connectToDatabase(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI must be set.");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");
}
