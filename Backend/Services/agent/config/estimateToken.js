import dotenv from "dotenv";
dotenv.config();

const MAX_CONTEXT_TOKENS = Number(process.env.MAX_CONTEXT_TOKENS || 6000);

const estimateTokens = (text = "") => Math.ceil(String(text).length / 4);

export const trimMessagesByTokens = (messages) => {
  const result = [];
  let usedTokens = 0;
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const msgTokens = estimateTokens(msg.content) + 4;
    if (usedTokens + msgTokens > MAX_CONTEXT_TOKENS && result.length > 0) {
      break;
    }
    usedTokens += msgTokens;
    result.push(msg);
  }
  return result.reverse();
};
