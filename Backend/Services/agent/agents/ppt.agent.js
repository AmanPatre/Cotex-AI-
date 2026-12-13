import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModel.js";
import { generatePpt } from "../utils/generatePPT.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { uploadToS3 } from "../utils/updloadToS3.js";

export const ppt = async (state) => {
  await checkAgentLimit(state.userId , "ppt")
  try {
    const prompt = `You are a professional presentation designer.

Return ONLY valid JSON.

Format:

{
"title":"",
"subtitle":"",
"slides":[
{
"title":"",
"points":[
"",
"",
"",
""
]
}
]
}

Rules:

- Generate exactly 6 content slides.
- Each slide should have 4-6 concise bullet points.
- No markdown.
- No explanation.
- No code block.
- Return ONLY JSON.

Topic:

${state.prompt}`;
    const LLM = await getModel("ppt");
    const res = await LLM.invoke(prompt);
    const data = JSON.parse(res.content);
    const ppt = await generatePpt(data);
    const pptBuffer = await ppt.write({
      outputType: "nodebuffer",
    });
    const filename = `ppt-${Date.now()}.pptx`;

    await uploadToS3(
      filename,
      pptBuffer,
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    );

   const downloadUrl =  await getFromS3(filename, 24 * 60);

    return {
      ...state,
      aiResponse: `# ✅ Presentation Generated

**${data.title}**

📥 [Download PPT](${downloadUrl})

_Link expires in 10 minutes._`,
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: error?.data?.message || "failed to generate ppt",
    };
  }
};
