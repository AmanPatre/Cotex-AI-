import { getModel } from "../config/llmModel.js";
import axios from "axios";
import { uploadToS3 } from "../utils/updloadToS3.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { checkAgentLimit } from "../config/agentLimit.js";
export const imageGen = async (state) => {
  await checkAgentLimit(state.userId , "image")
  try {
    const LLM = await getModel("image");
    const res = await LLM.invoke(`
        You are an elite AI image prompt engineer.

Convert the user request into a highly detailed image generation prompt.

Requirements:

- Cinematic lighting
- Professional composition
- Ultra realistic
- High detail
- Beautiful color palette
- Sharp focus
- 8K quality
- Photorealistic
- Depth of field
- Professional photography
- Stunning visuals

Return only the image prompt.

User Request:
${state.prompt}

        `);

    const prompt = res.content.trim();

    const imageURL = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`;

    const imagesRes = await axios.get(imageURL, {
      responseType: "arraybuffer",
    });

    const buffer = Buffer.from(imagesRes.data);
    const filename = `${Date.now()}.png`;

    await uploadToS3(filename, buffer, "image/png");
    const downloadUrl = await getFromS3(filename, 24*60);

    return {
      ...state,
      aiResponse: `
![Generated Image](${downloadUrl})

📥 [Download Image](${downloadUrl})

⏳ Link expires in 10 minutes.`,
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: error?.data?.message || "failed to generate image",
    };
  }
};
