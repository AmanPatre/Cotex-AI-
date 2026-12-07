import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessages } from "../config/memory.js";

export const agent = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { convoId } = req.params;
    const { prompt,agent } = req.body ?? {};

    if (!prompt?.trim()) {
      return res.status(400).json({ message: "Prompt is required" });
    }
    

    //api for the savving of the message
    await axios.post(
      `${process.env.CHAT_SERVICE}/conversation/${convoId}/save-message`,
      { role: "user", content: prompt },
      { headers: { "x-user-id": userId } },
    );

    const result = await graph.invoke({
      prompt,
      conversationId: convoId,
      userId,
      agent
    });
    const response = result.aiResponse;
    const images = result.images
    const artifacts = result.artifacts

    // saving the message in the redis for the assistant
    // saving the message in the redis for the user
    await addMessages(convoId, "user", prompt);
    await addMessages(convoId, "assistant", response);

    await axios.post(
      `${process.env.CHAT_SERVICE}/conversation/${convoId}/save-message`,
      { role: "assistant", content: response, images: images, artifact: artifacts },
      { headers: { "x-user-id": userId } },
    );

    return res.status(200).json({
      answer : response,
      images : images,
      artifacts: artifacts
    });
  } catch (error) {
    console.error(
      "agent controller error:",
      error.response?.data ?? error.message,
    );
    return res.status(500).json({ message: `Agent Error ${error}` });
  }
};
