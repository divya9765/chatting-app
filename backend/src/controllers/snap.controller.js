import Snap from "../models/snap.model.js";
import cloudinary from "../lib/cloudinary.js";

export const uploadSnap = async (req, res) => {
  try {
    const { image, caption } = req.body;
    const owner = req.user._id;

    if (!image) {
      return res.status(400).json({ message: "Image is required" });
    }

    let mediaUrl = null;
    const isDataUrl = /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(image);
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      mediaUrl = image; // fallback to base64
    } else if (isDataUrl) {
      try {
        const up = await cloudinary.uploader.upload(image, { folder: "chat-app/snaps", resource_type: "image" });
        mediaUrl = up.secure_url;
      } catch (e) {
        mediaUrl = image; // fallback if Cloudinary fails
      }
    } else {
      mediaUrl = image; // not a data URL, store as-is
    }

    const snap = await Snap.create({
      owner,
      mediaUrl,
      caption,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    res.status(201).json(snap);
  } catch (e) {
    res.status(500).json({ message: "Failed to upload snap" });
  }
};

export const listSnaps = async (req, res) => {
  try {
    const snaps = await Snap.find({}).sort({ createdAt: -1 }).populate("owner", "fullName profilePic");
    res.json(snaps);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch snaps" });
  }
};

export const viewSnap = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const snap = await Snap.findByIdAndUpdate(
      id,
      { $addToSet: { viewers: userId } },
      { new: true }
    );
    res.json(snap);
  } catch (e) {
    res.status(500).json({ message: "Failed to view snap" });
  }
};
