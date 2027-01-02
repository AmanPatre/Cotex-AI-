import { QdrantVectorStore } from "@langchain/qdrant";
import { Document } from "@langchain/core/documents";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import dotenv from "dotenv";
import { embeddings } from "./embeddings.js";
import { getModel } from "./llmModel.js";

dotenv.config();

const COLLECTION_NAME = "user_memories";
const MIN_SCORE = 0.55;

export const getUserMemories = async (userId, query, k = 4) => {
  if (!userId || !query?.trim()) {
    return [];
  }
  try {
    const store = await QdrantVectorStore.fromExistingCollection(embeddings, {
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
      collectionName: COLLECTION_NAME,
    });
    const filter = {
      must: [
        {
          key: "metadata.userId",
          match: { value: String(userId) },
        },
      ],
    };
    const results = await store.similaritySearchWithScore(query, k, filter);

    return results
      .filter(([, score]) => score >= MIN_SCORE)
      .map(([doc]) => doc.pageContent);
  } catch (error) {
    console.log("Semantic Memory Error", error);
    return [];
  }
};

export const extractAndSaveMemory = async (userId, prompt, aiResponse) => {
  if (!userId || !prompt?.trim() || !aiResponse) return;
  try {
    const llm = await getModel("intent");

    const messages = [
      new SystemMessage(
        `Extract durable, long-term facts or preferences about the user from this message (name, role, tech stack, language preference, ongoing projects, preferred style).
Ignore one-off questions, greetings, temporary tasks, or sensitive secrets/passwords/API keys.
Return ONLY a valid JSON array of short strings (max 3 items).
If there is nothing worth remembering long-term, return [].
No markdown, no backticks, no explanation.`,
      ),
      new HumanMessage(
        `
        User Message : ${prompt}
        AI Response : ${aiResponse}
        `,
      ),
    ];
    const response = await llm.invoke(messages);
    const raw = String(response.content || "")
      .replace(/```json|```/g, "")
      .trim();

    const facts = JSON.parse(raw);
    if (!Array.isArray(facts) || facts.length === 0) return;

    const docs = facts
      .filter((f) => typeof f === "string" && f.trim().length > 0)
      .slice(0, 3)
      .map(
        (fact) =>
          new Document({
            pageContent: fact.trim(),
            metadata: {
              userId: String(userId),
              createdAt: new Date().toISOString(),
            },
          }),
      );

    if (docs.length === 0) return;
    const store = await QdrantVectorStore.fromDocuments(docs, embeddings, {
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
      collectionName: COLLECTION_NAME,
    });

    await store.client
      .createPayloadIndex(COLLECTION_NAME, {
        field_name: "metadata.userId",
        field_schema: "keyword",
      })
      .catch(() => {});
  } catch (error) {
    console.log("Saving Semantic Memory Error: ", error);
  }
};
