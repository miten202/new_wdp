import express from "express";
import adminController from "../controllers/adminController.js";

const router = express.Router();

router.get("/users", adminController.listUsers);
router.put("/users/:id/status", adminController.toggleUserBlock);
router.get("/mentor-requests", adminController.listMentorRequests);
router.put("/mentor-requests/:id/approve", adminController.approveMentor);
router.put("/mentor-requests/:id/reject", adminController.rejectMentor);
router.get("/daily-tasks", adminController.listDailyTasks);
router.post("/daily-tasks", adminController.createDailyTask);
router.delete("/daily-tasks/:id", adminController.deleteDailyTask);

export default router;
