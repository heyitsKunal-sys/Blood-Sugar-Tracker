import express from "express";
import { login, register } from "../controllers/authControllers.js";
import { verifyToken } from "../middleware/authMiddleware.js";
const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.get("/me", verifyToken, (req, res) => {
  res.json({
    message: "Authenticated successfully",
    userId: req.userId
  });
});

export default router;