import { Router } from "express";
import {
  generateQuiz,
  getSession,
  listSessions,
  submitQuiz,
} from "../controllers/quizController.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../utils/errors.js";
import { generateQuizSchema, submitQuizSchema } from "../schemas/index.js";

const router = Router();

// ── All protected ──
router.post("/generate", requireAuth, validateBody(generateQuizSchema), generateQuiz);
router.get("/", requireAuth, listSessions);
router.get("/:id", requireAuth, getSession);
router.post("/:id/submit", requireAuth, validateBody(submitQuizSchema), submitQuiz);

export const quizRouter = router;
