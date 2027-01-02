import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModel.js";
import { getMemory } from "../config/memory.js";
import { getSummary } from "../config/summary.js";

export const coding = async (state) => {
  await checkAgentLimit(state.userId, "coding");
  try {
    const summary = await getSummary(state.conversationId);
    const history = await getMemory(state.conversationId, state.userId);
    const last = history[history.length - 1];
    if (last?.role === "user" && last.content?.trim() === state.prompt.trim()) {
      history.pop();
    }
    const historyText = history
      .slice(-6)
      .map((m) => `${m.role} : ${m.content}`)
      .join("\n");

    const contextBlock = `
${summary ? `Conversation Summary:\n<conversation_summary>\n${summary}\n</conversation_summary>\n` : ""}
${historyText ? `Recent Chat:\n<recent_chat>\n${historyText}\n</recent_chat>\n` : ""}
`;

    const intentLLM = await getModel("intent");
    const LLM = await getModel("coding");

    const intentRes = await intentLLM.invoke(`
        You are an intent classifier.
        Return ONLY one of these values.

CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

Context : ${contextBlock}

User Request:
${state.prompt}
    `);
    const intent = intentRes.content.trim();

    if (intent == "CODE_GENERATION") {
      const prompt = `You are CortexAI Coding Agent.

Generate the requested project.

Default stack:
- HTML
- CSS
- JavaScript

Use React / Next.js / Vue ONLY if explicitly requested.

Rules:

- Responsive
- Modern UI
- CSS Variables
- Flexbox/Grid
- Smooth Scroll
- Hover Effects
- Beautiful spacing
- Single page unless user asks otherwise.

IMAGES
=========================

Always use real Unsplash images.

Never use placeholders.

Return ONLY valid JSON.

Schema:

{
  "files":[
    {
      "name":"index.html",
      "content":"..."
    },
    {
      "name":"style.css",
      "content":"..."
    },
    {
      "name":"script.js",
      "content":"..."
    }
  ]
}

Rules:

- Output must start with {
- Output must end with }
- No markdown
- No explanation
- No extra text
- No \`\`\`
- Never mention intent

Context : ${contextBlock}

User Request:
${state.prompt}
        `;

      const res = await LLM.invoke(prompt);
      const data = JSON.parse(res.content);
      return {
        ...state,
        aiResponse: "Code Generated Successfully",
        artifacts: {
          id: Date.now(),
          type: "Project",
          files: data.files || [],
          title: state.prompt,
        },
      };
    }

    const res = await LLM.invoke(
      `
        The user's request is:

${intent}

Return Markdown only.

Never generate project files.

Use headings like:

# Overview

## Explanation

## Problems

## Improvements

## Best Practices

## Optimized Code (if needed)

Context : ${contextBlock}

User Request:

${state.prompt}
        
    `,
    );

    const data = res.content;
    return {
      ...state,
      aiResponse: data,
      artifacts: [],
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: error?.data?.message || "failed to generate Code",
    };
  }
};
