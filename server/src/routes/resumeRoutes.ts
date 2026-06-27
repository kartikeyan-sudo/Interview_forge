import { Router } from "express";
import multer from "multer";
import { memoryStorage } from "multer";
import {
  uploadResume,
  listResumes,
  getResume,
  deleteResume,
} from "../controllers/resumeController.js";
import { requireAuth } from "../middlewares/auth.js";
import { env } from "../config/env.js";
import { createHttpError } from "../utils/errors.js";

const router = Router();

// ── Multer: memory storage (small files, parsed server-side) ──
const upload = multer({
  storage: memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(createHttpError(400, "Only PDF and DOCX files are accepted"));
    }
  },
});

// ── All routes protected ──
router.post("/", requireAuth, upload.single("file"), uploadResume);
router.get("/", requireAuth, listResumes);
router.get("/:id", requireAuth, getResume);
router.delete("/:id", requireAuth, deleteResume);

export const resumeRouter = router;
