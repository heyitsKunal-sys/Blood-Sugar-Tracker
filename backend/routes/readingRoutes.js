import express from "express";

import {
    addReading,
    deleteReading,
    editReading,
    getReadings
} from "../controllers/readingController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken);

router.post("/", addReading);
router.get("/", getReadings);
router.patch("/:id", editReading);
router.delete("/:id", deleteReading);



export default router;