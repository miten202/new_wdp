import express from "express";
import courseController from "../controllers/courseController.js";

const router = express.Router();

router.post("/", courseController.createCourse);
router.put("/:id", courseController.updateCourse);
router.delete("/:id", courseController.deleteCourse);
router.put("/:id/status", courseController.toggleStatus);

export default router;
