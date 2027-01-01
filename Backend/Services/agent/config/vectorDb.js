import { QdrantVectorStore } from "@langchain/qdrant";
import dotenv from "dotenv";
dotenv.config();
export const vectorStore = async (docs, collectionName) => {
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    docs,
    embeddings,
    {
      url: process.env.QDRANT_URL,
      collectionName: collectionName,
    },
  );

  return vectorStore;
};
