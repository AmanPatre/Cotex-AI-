import fs from "fs";
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { vectorStore } from "../config/vectorDb.js";
import { getModel } from "../config/llmModel.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { deductCredits } from "../utils/deductCredits.js";

export const pdfRag = async (state) => {
  try {
    const buffer = fs.readFileSync(state.file.path);
    const pdf = new PDFParse({
      data: buffer,
    });
    const result = await pdf.getText();
    const text = result.text;

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    const docs = await splitter.createDocuments([text]);
    const collectionName = `pdf-${Date.now()}`;
    const store = await vectorStore(docs, collectionName);

    // after prompt
    const relevantDocs = await store.similaritySearch(state.prompt, 5);
    const context = relevantDocs.map((d) => d.pageContent).join("\n\n");

    const llm = await getModel("pdf-rag");

    const messages = [
      new SystemMessage(
        `You are a helpful and precise PDF document assistant. Your job is to answer the user's question using ONLY the document context provided inside the <context> tags in the user's message.

Rules:
- Base every claim strictly on the provided context. Do not use outside knowledge or make up details.
- If the answer cannot be found in the context, clearly say: "I couldn't find the answer to that in the provided document."
- Be concise, well-structured, and easy to read. Always format your response using clean Markdown (headings, bullet points, numbered lists, bold text, code blocks, or tables where appropriate).
- Preserve exact facts, numbers, names, dates, and definitions from the document.
- If the context contains conflicting or incomplete information, note it clearly.
- Do not mention "chunks", "embeddings", "vector search", or "retrieved context" in your reply—speak naturally as someone who read the document.`,
      ),
      new HumanMessage(
        `<context>
${context}
</context>

Question: ${state.prompt}`,
      ),
    ];

    const response = await llm.invoke(messages);
    await deductCredits(state.userId, "pdf-rag");
    return {
      ...state,
      aiResponse: response.content,
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: "Failed to analyze the PDF",
    };
  } finally {
    fs.unlinkSync(state.file.path);
  }
};
