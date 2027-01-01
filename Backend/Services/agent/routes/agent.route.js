import express from "express";
import { agent } from "../controllers/agent.controllers.js";
import multer from "../config/multer.js";
const router = express.Router();
router.post("/chat/:convoId", multer.single("file"), agent);
export default router;
