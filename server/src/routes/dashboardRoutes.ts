import { Router } from "express";
import {
  getDashboardStats,
  getReport,
  listReports,
} from "../controllers/dashboardController.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/stats", requireAuth, getDashboardStats);
router.get("/reports", requireAuth, listReports);
router.get("/reports/:id", requireAuth, getReport);

export const dashboardRouter = router;
