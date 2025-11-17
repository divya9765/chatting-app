import mongoose from "mongoose";

const snapSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    mediaUrl: { type: String, required: true },
    caption: { type: String },
    expiresAt: { type: Date, required: true },
    viewers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

snapSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Snap = mongoose.model("Snap", snapSchema);
export default Snap;
