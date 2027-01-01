import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { deductCredits } from "../utils/deductCredits.js";
import { getModel } from "../config/llmModel.js";

import fs from "fs/promises";

export const imageAnalyzer = async (state) => {
  try {
    const llm = await getModel("imageAnalyzer");
    const imageBuffer = await fs.readFile(state.file.path);
    const base64image = imageBuffer.toString("base64");

    const messages = [
      new SystemMessage(`You are Cortex AI's Image Analyzer Agent, an expert at understanding and analyzing images accurately.

Your job:
- Carefully examine the uploaded image and answer the user's request.
- If no specific question is asked, provide a clear, structured breakdown of what is in the image.
- For screenshots, UI, or code: read and transcribe visible text/code accurately, identify errors or layout details, and explain clearly.
- For charts, diagrams, or documents: extract key data, trends, labels, and takeaways.
- Never guess or invent details that are blurry, cut off, or not visible—explicitly state what cannot be read.

Format your response in clean GitHub-flavored Markdown (short paragraphs, bullet points, and code blocks where helpful).`),
      new HumanMessage({
        content: [
          {
            type: "text",
            text: state.prompt || "Analyze this image",
          },
          {
            type: "image_url",
            image_url: {
              url: `data:${state.file.mimetype};base64,${base64image}`,
            },
          },
        ],
      }),
    ];
    const response = await llm.invoke(messages);
    await deductCredits(state.userId, "imageAnalyzer");

    return {
      ...state,
      aiResponse: response.content,
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: "Failed to analyze the image",
    };
  } finally {
    await fs.unlink(state.file.path);
  }
};
