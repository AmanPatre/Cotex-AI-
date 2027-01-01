import { StateGraph } from "@langchain/langgraph";
import { agentState } from "./state.js";
import { router } from "./router.js";
import { chatAgent } from "../agents/chat.agent.js";
import { search } from "../agents/search.agent.js";
import { coding } from "../agents/coding.agent.js";
import { pdf } from "../agents/pdf.agent.js";
import { ppt } from "../agents/ppt.agent.js";
import { imageGen } from "../agents/imageGen.agent.js";
import { pdfRag } from "../agents/pdfRag.agent.js";
import { imageAnalyzer } from "../agents/imageAnalyzer.agent.js";

//initializing the graph
const workflow = new StateGraph(agentState);

//nodes
workflow.addNode("router", router);
workflow.addNode("chat", chatAgent);
workflow.addNode("search", search);
workflow.addNode("coding", coding);
workflow.addNode("pdf", pdf);
workflow.addNode("ppt", ppt);
workflow.addNode("imageGen", imageGen);
workflow.addNode("pdfRag", pdfRag);
workflow.addNode("imageAnalyzer", imageAnalyzer);

workflow.addEdge("search", "chat");

workflow.addEdge("chat", "__end__");
workflow.addEdge("coding", "__end__");
workflow.addEdge("pdf", "__end__");
workflow.addEdge("ppt", "__end__");
workflow.addEdge("imageGen", "__end__");
workflow.addEdge("pdfRag", "__end__");
workflow.addEdge("imageAnalyzer", "__end__");

//connection
workflow.addEdge("__start__", "router");
workflow.addConditionalEdges(
  "router",
  (state) => {
    switch (state.agent) {
      case "chat":
        return "chat";
      case "search":
        return "search";
      case "coding":
        return "coding";
      case "pdf":
        return "pdf";
      case "ppt":
        return "ppt";
      case "imageGen":
        return "imageGen";
      case "pdfRag":
        return "pdfRag";
      case "imageAnalyzer":
        return "imageAnalyzer";
      default:
        return "chat";
    }
  },
  {
    chat: "chat",
    search: "search",
    coding: "coding",
    pdf: "pdf",
    ppt: "ppt",
    imageGen: "imageGen",
    pdfRag: "pdfRag",
    imageAnalyzer: "imageAnalyzer",
  },
);

//compile the complete Graph

export const graph = workflow.compile();
