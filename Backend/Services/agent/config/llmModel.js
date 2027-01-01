import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenRouter } from "@langchain/openrouter";

const groq = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxTokens: undefined,
  maxRetries: 2,
  // other params...
});

const gemini = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
  maxRetries: 2,

});

const openRouter = new ChatOpenRouter({
  model: "deepseek/deepseek-chat",
  temperature: 0,
  maxTokens: 10000,
});

export const getModel = async (agent) => {
  if (agent == "chat") {
    return groq;
  } else if (agent == "search") {
    return groq;
  } else if (agent == "coding") {
    return openRouter;
  } else if (agent == "intent") {
    return groq;
  } else if (agent == "imageAnalyzer") {
    return gemini;
  } else if (agent == "pdf-rag") {
    return groq;
  } else {
    return groq;
  }
};
