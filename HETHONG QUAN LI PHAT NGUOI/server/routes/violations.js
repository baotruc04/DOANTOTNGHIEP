import express from "express";
import { getAllViolations, getViolationById, createViolationSimulated, updateViolationStatus } from "../controllers/violationController.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Allow public simulate for camera triggers (simulate sensor data)
router.post("/simulate", createViolationSimulated);

router.use(authMiddleware);

router.get("/", roleMiddleware("ADMIN", "CSGT"), getAllViolations);
router.get("/:id", roleMiddleware("ADMIN", "CSGT"), getViolationById);
router.put("/:id", roleMiddleware("ADMIN", "CSGT"), updateViolationStatus);

export default router;
