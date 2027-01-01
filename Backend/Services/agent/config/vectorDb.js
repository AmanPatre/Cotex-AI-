import { QdrantVectorStore } from "@langchain/qdrant";
import dotenv from "dotenv";
import { embeddings } from "./embeddings.js";
dotenv.config();
export const vectorStore = async (docs, collectionName) => {
  const vectorStore = await QdrantVectorStore.fromDocuments(
    docs,
    embeddings,
    {
      url: process.env.QDRANT_URL,
      collectionName: collectionName,
    },
  );

  return vectorStore;
};
