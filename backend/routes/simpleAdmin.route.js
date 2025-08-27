import express from "express";
import { adminLogin, getAdminProfile, healthCheck } from "../controllers/simpleAdmin.controller.js";

const router = express.Router();

// Public routes (no auth required)
router.post("/login", adminLogin);
router.get("/health", healthCheck);

// Protected routes (require admin auth)
router.get("/me", getAdminProfile);

export default router;
