import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import Client from "../../models/legal/Client.js";

const router = express.Router();

// ---- Multer Storage Setup ----
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join("uploads", "clients", req.params.clientId);
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const safeName = `${Date.now()}_${file.originalname.replace(/\s+/g, "_")}`;
    cb(null, safeName);
  }
});

const upload = multer({ storage });

// ---- Upload Document ----
router.post("/:clientId/upload", upload.single("document"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const filePath = `/uploads/clients/${req.params.clientId}/${req.file.filename}`;

    await Client.findByIdAndUpdate(req.params.clientId, {
      $push: { documents: filePath }
    });

    res.json({ message: "File uploaded successfully", path: filePath });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Failed to upload file" });
  }
});

// ---- Delete Document ----
router.delete("/:clientId/delete", async (req, res) => {
  const { path: filePath } = req.body;

  if (!filePath) return res.status(400).json({ error: "No file path provided" });

  try {
    await Client.findByIdAndUpdate(req.params.clientId, {
      $pull: { documents: filePath }
    });

    const fullPath = path.join(process.cwd(), filePath);
    fs.unlink(fullPath, (err) => {
      if (err) {
        console.error("File deletion error:", err);
        return res.status(500).json({ error: "Failed to delete file" });
      }
      res.json({ message: "File deleted successfully" });
    });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Failed to delete file from DB" });
  }
});

export default router;
