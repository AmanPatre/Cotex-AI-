import express from "express";
import {
    createConversation,
    getConversations,
    saveMessage,
    getMessages
} from "../controller/chat.controller.js";

const router = express.Router()

router.post("/create-conversation", createConversation)
router.get("/get-conversation", getConversations)
router.get("/get-messages/:convId", getMessages)
router.post("/conversation/:convId/save-message", saveMessage)

export default router
