import express from "express";
import { getAllFines, getFineById, createFine, payFineSimulated, lookupPlate } from "../controllers/fineController.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Public routes for plate lookup and simulated payments
router.get("/lookup/:plate", lookupPlate);
router.post("/pay-simulated/:id", payFineSimulated);

// Authenticated routes
router.get("/", authMiddleware, roleMiddleware("ADMIN", "CSGT"), getAllFines);
router.get("/:id", authMiddleware, roleMiddleware("ADMIN", "CSGT"), getFineById);
router.post("/", authMiddleware, roleMiddleware("ADMIN", "CSGT"), createFine);

export default router;
