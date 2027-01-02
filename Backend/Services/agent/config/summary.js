import redis from "../../../Shared/redis/redis.js";
import { getModel } from "./llmModel.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const SUMMARY_TTL = 24 * 60 * 60;
const summaryKey = (convoId) => `summary:${convoId}`;

export const getSummary = async (convoId) => {
  try {
    return (await redis.get(summaryKey(convoId))) || "";
  } catch (error) {
    console.log("Get Summary Error", error);
    return "";
  }
};

export const updateSummary = async (convoId, droppedMessages) => {
  if (!droppedMessages || droppedMessages.length === 0) return;

  try {
    const existing = await getSummary(convoId);
    const llm = await getModel("intent");
    const transcript = droppedMessages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    const messages = [
      new SystemMessage(
        `Update the running conversation summary using the newly archived messages.
Keep only durable facts, user preferences, goals, decisions, and key technical details.
Keep it concise (max 8 short bullet points). Output only the updated summary.`,
      ),
      new HumanMessage(
        `Existing summary:\n${existing || "(none)"}\n\nNew messages to fold in:\n${transcript}`,
      ),
    ];

    const response = await llm.invoke(messages);
    const updated = String(response.content || "").trim();
    if (updated) {
      await redis.set(summaryKey(convoId), updated, "EX", SUMMARY_TTL);
    }
  } catch (error) {
    console.log("Updated Summary Error : ", error);
  }
};
