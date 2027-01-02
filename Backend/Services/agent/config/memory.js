import redis from "../../../Shared/redis/redis.js";
import { getMessages } from "../utils/getMessages.js";
import { trimMessagesByTokens } from "./estimateToken.js";
import { updateSummary } from "./summary.js";

const TTL_SECONDS = 24 * 60 * 60;
// we keep only the latest 20 messages, so the context window is 20 messages
const MAX_MESSAGES = 20;

export const getMemory = async (convoId, userId) => {
  try {
    const key = `messages-${convoId}`;
    const cached = await redis.get(key);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) {
        return trimMessagesByTokens(parsed);
      }
    }

    const messages = await getMessages(convoId, userId);
    if (!messages) return []; // fetch failed: don't cache, retry next time

    const recent = messages.slice(-MAX_MESSAGES);
    await redis.set(key, JSON.stringify(recent), "EX", TTL_SECONDS);
    return trimMessagesByTokens(recent);
  } catch (error) {
    console.error("getMemory error:", error);
    return [];
  }
};

export const addMessages = async (convoId, role, content) => {
  const key = `messages-${convoId}`;
  const rawMessages = await redis.get(key);
  let messages = rawMessages ? JSON.parse(rawMessages) : [];
  if (!Array.isArray(messages)) messages = [];

  messages.push({ role, content });
  if (messages.length > MAX_MESSAGES) {
    const dropped = messages.slice(0, messages.length - MAX_MESSAGES);
    messages = messages.slice(-MAX_MESSAGES);
    updateSummary(convoId, dropped).catch((error) => {
      console.log("updateSummary failed:", error.message);
    });
  }

  await redis.set(key, JSON.stringify(messages), "EX", TTL_SECONDS);
};
