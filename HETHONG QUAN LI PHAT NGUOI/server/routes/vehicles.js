import express from "express";
import { getAllVehicles, getVehicleByPlate, createVehicle } from "../controllers/vehicleController.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", roleMiddleware("ADMIN", "CSGT"), getAllVehicles);
router.get("/:plate", roleMiddleware("ADMIN", "CSGT"), getVehicleByPlate);
router.post("/", roleMiddleware("ADMIN", "CSGT"), createVehicle);

export default router;
