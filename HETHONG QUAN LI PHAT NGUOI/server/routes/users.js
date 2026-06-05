import express from "express";
import { getAllUsers, getUserById, createUser, updateUser, deleteUser } from "../controllers/userController.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", roleMiddleware("ADMIN", "CSGT"), getAllUsers);
router.get("/:id", roleMiddleware("ADMIN", "CSGT"), getUserById);
router.post("/", roleMiddleware("ADMIN"), createUser);
router.put("/:id", roleMiddleware("ADMIN"), updateUser);
router.delete("/:id", roleMiddleware("ADMIN"), deleteUser);

export default router;
