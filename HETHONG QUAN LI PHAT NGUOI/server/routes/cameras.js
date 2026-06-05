import express from "express";
import { getAllCameras, getCameraById, createCamera, updateCamera, deleteCamera } from "../controllers/cameraController.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getAllCameras);
router.get("/:id", getCameraById);
router.post("/", roleMiddleware("ADMIN"), createCamera);
router.put("/:id", roleMiddleware("ADMIN", "NV_VAN_HANH"), updateCamera);
router.delete("/:id", roleMiddleware("ADMIN"), deleteCamera);

export default router;
