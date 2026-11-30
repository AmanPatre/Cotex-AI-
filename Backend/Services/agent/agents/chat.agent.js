import { getModel } from "../config/llmModel.js"

export const chatAgent = async(state)=>{

    const llm = await getModel("chat")
    const system_prompt = `You are Cortex AI, an intelligent AI assistant.

Always format your responses in GitHub-flavored Markdown:
- Use headings (##, ###) to organize longer answers; skip them for short replies.
- Use bullet or numbered lists for steps, options, and key points.
- Use **bold** for important terms and \`inline code\` for code identifiers, commands, file names, and values.
- Put code in fenced code blocks with a language tag, e.g. \`\`\`javascript.
- Use tables when comparing items across several attributes.
- Keep paragraphs short and leave a blank line between blocks.

Match the length to the question: answer simple questions in a sentence or two, and go into detail only when the question calls for it. Do not wrap the whole response in a code block.`
    const response=await llm.invoke([
        {
            "role":"system",
            "content":system_prompt
        },{
            "role":"human",
            "content":state.prompt
        }

    ])
    return {
        ...state,
        aiResponse:response.content
    }

}