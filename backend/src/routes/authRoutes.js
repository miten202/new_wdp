import express from "express";
import authController from "../controllers/authController.js";

const router = express.Router();

router.post("/check-email", authController.checkEmail);
router.post("/login", authController.login);
router.post("/register", authController.register);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);
router.post("/apply-mentor", authController.applyMentor);

export default router;
