import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const UserSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  resetTokenHash: { type: String, default: null, select: false },
  resetTokenExpiresAt: { type: Date, default: null, select: false },
}, { timestamps: true });

const JournalSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
  body: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
  mood: { type: Number, required: true, min: 1, max: 5 },
  stress: { type: Number, required: true, min: 1, max: 10 },
  entry_date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  ai: { type: Schema.Types.Mixed, default: null },
}, { timestamps: true });

const AIUsageSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  day: { type: String, required: true },
  count: { type: Number, default: 0, required: true },
}, { timestamps: true });
AIUsageSchema.index({ userId: 1, day: 1 }, { unique: true });

export type UserDocument = InferSchemaType<typeof UserSchema> & mongoose.Document;
export type JournalDocument = InferSchemaType<typeof JournalSchema> & mongoose.Document;
export const User: Model<any> = mongoose.models.User || mongoose.model("User", UserSchema);
export const JournalEntry: Model<any> = mongoose.models.JournalEntry || mongoose.model("JournalEntry", JournalSchema);
export const AIUsage: Model<any> = mongoose.models.AIUsage || mongoose.model("AIUsage", AIUsageSchema);
