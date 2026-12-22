import mongoose from "mongoose";

export const ISSUE_CATEGORIES = [
  "Roads",
  "Lighting",
  "Waste",
  "Water",
  "Parks",
  "Other"
];

export const ISSUE_STATUSES = [
  "reported",
  "acknowledged",
  "in_progress",
  "resolved"
];

const geoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["Point"], required: true },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coordinates) =>
          coordinates.length === 2 &&
          coordinates.every(Number.isFinite) &&
          coordinates[0] >= -180 &&
          coordinates[0] <= 180 &&
          coordinates[1] >= -90 &&
          coordinates[1] <= 90,
        message: "Coordinates must be longitude and latitude within valid ranges."
      }
    }
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: { type: String, enum: ISSUE_CATEGORIES, required: true },
    status: { type: String, enum: ISSUE_STATUSES, default: "reported" },
    location: {
      address: { type: String, required: true, trim: true, maxlength: 300 },
      coordinates: { type: geoPointSchema, default: undefined }
    },
    photoUrl: { type: String, trim: true, maxlength: 2048 },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    statusHistory: [
      {
        status: { type: String, enum: ISSUE_STATUSES, required: true },
        note: { type: String, trim: true, maxlength: 1000 },
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true
        },
        changedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

issueSchema.index({ "location.coordinates": "2dsphere" });
issueSchema.index({ status: 1, category: 1, createdAt: -1 });

export default mongoose.model("Issue", issueSchema);
