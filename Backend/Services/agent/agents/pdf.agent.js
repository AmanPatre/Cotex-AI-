import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModel.js";
import { generatePDF } from "../utils/generatepdf.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { uploadToS3 } from "../utils/updloadToS3.js";
export const pdf = async (state) => {
  await checkAgentLimit(state.userId , "pdf")
  try {
    const LLM = await getModel("pdf");
    const prompt = `
        You are an expert document writer.

Return ONLY valid JSON.

Do NOT return markdown.

Do NOT return explanations.

Structure:

{
"title":"",
"subtitle":"",
"sections":[
{
"heading":"",
"points":[]
}
]
}

Generate 4-8 sections.

Each section should have 3-6 concise bullet points.

Topic:

${state.prompt}
        `;

        const res = await LLM.invoke(prompt);
        const cleaned = res.content.replace(/```json\n?|```/g, "").trim();
        const data = JSON.parse(cleaned);
       const pdfBuffer = await generatePDF(data);
       const filename = `pdf-${Date.now()}.pdf`;
       await uploadToS3(filename , pdfBuffer , "application/pdf")
       const downloadURL = await getFromS3(filename , 24*60)

       return {
          ...state,
          aiResponse:`# PDF Generated

**${data.title}**

📥 [Download PDF](${downloadURL})

_Link expires in 10 minutes._`
        }

  } catch (error) {
    return {
        ...state , 
        aiResponse:error?.data?.message || "Failed  to generate the PDF"
    }
  }
};
