import express from "express";
import { getAllAppeals, createAppeal, resolveAppeal } from "../controllers/appealController.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Public submission of appeals
router.post("/", createAppeal);

// Authenticated routes
router.get("/", authMiddleware, roleMiddleware("ADMIN", "CSGT"), getAllAppeals);
router.put("/resolve/:id", authMiddleware, roleMiddleware("ADMIN", "CSGT"), resolveAppeal);

export default router;
