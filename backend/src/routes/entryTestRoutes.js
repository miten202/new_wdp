import express from "express";
import entryTestController from "../controllers/entryTestController.js";

const router = express.Router();

router.get("/:category_id", entryTestController.getTest);
router.post("/submit", entryTestController.submitTest);

export default router;
