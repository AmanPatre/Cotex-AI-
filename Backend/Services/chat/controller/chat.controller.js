import prisma from "../src/lib/prisma.js"

const createConversation = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        const { title } = req.body ?? {}

        const conversation = await prisma.conversation.create({
            data: {
                userId,
                ...(title?.trim() && { title: title.trim() })   // otherwise schema default "New Chat"
            }
        })

        return res.status(201).json(conversation)
    }
    catch (error) {
        console.error("createConversation error:", error)
        return res.status(500).json({ message: "Failed to create conversation" })
    }
}

const getConversations = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        const conversations = await prisma.conversation.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            select: {
                id: true,
                title: true,
                createdAt: true,
                updatedAt: true,
                _count: {
                    select: { message: true }
                }
            }
        })

        return res.status(200).json(conversations)
    }
    catch (error) {
        console.error("getConversations error:", error)
        return res.status(500).json({ message: "Failed to fetch conversations" })
    }
}

const getMessages = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        const { convId } = req.params

        const messages = await prisma.conversation.findFirst({
            where: { id: convId, userId },
            include: {
                message: {
                    orderBy: { createdAt: "asc" },
                    include: {
                        artifacts: {
                            include: { files: true }
                        }
                    }
                }
            }
        })

        if (!messages) {
            return res.status(404).json({ message: "Conversation not found" })
        }

        return res.status(200).json(messages)
    }
    catch (error) {
        console.error("getConversationById error:", error)
        return res.status(500).json({ message: "Failed to fetch conversation" })
    }
}

const saveMessage = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        const { convId } = req.params
        const { role, content , images, artifact } = req.body ?? {}

        if (!content?.trim()) {
            return res.status(400).json({ message: "Content is required" })
        }
        if (!["user", "assistant"].includes(role)) {
            return res.status(400).json({ message: "Role must be 'user' or 'assistant'" })
        }

        // make sure the conversation exists AND belongs to this user
        const conversation = await prisma.conversation.findFirst({
            where: { id: convId, userId },
            select: { id: true, title: true }
        })
        if (!conversation) {
            return res.status(404).json({ message: "Conversation not found" })
        }

        // build the conversation update
        const updateData = {
            updatedAt: new Date()   // moves chat to top of the sidebar
        }
        if (conversation.title === "New Chat" && role === "user") {
            updateData.title = content.trim().slice(0, 50)   // first user message becomes the title
        }

        // save message + update conversation together
        const [message] = await prisma.$transaction([
            prisma.message.create({
                data: {
                    role,
                    content: content.trim(),
                    conversationId: convId,
                    images: Array.isArray(images) ? images : [],
                    ...(artifact && {
                        artifacts: {
                            create: {
                                type: artifact.type,
                                title:artifact.title || "Artifact",
                                files: {
                                    create: (artifact.files ?? []).map((f) => ({
                                        name: f.name,
                                        content: f.content
                                    }))
                                }
                            }
                        }
                    })
                },
                include: {
                    artifacts: {
                        include: { files: true }
                    }
                }
            }),
            prisma.conversation.update({
                where: { id: convId },
                data: updateData
            })
        ])

        return res.status(201).json(message)
    }
    catch (error) {
        console.error("saveMessage error:", error)
        return res.status(500).json({ message: "Failed to save message" })
    }
}

export { createConversation, getConversations, getMessages, saveMessage }
