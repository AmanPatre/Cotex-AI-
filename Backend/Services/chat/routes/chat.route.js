import express from "express";
import {
    createConversation,
    getConversations,
    saveMessage,
    getMessages
} from "../controller/chat.controller.js";

const router = express.Router()

router.post("/conversation", createConversation)
router.get("/conversation", getConversations)
router.get("/conversation/:convId", getMessages)
router.post("/conversation/:convId/messages", saveMessage)

export default router
