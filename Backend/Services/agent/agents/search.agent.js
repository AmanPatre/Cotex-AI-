import { checkAgentLimit } from "../config/agentLimit.js";
import { searchTool } from "../config/tavily.js";
export const search = async (state) => {
  await checkAgentLimit(state.userId, "search");
  try {
    const results = await searchTool.invoke({
      query: state.prompt,
    });
    console.log(results);

    return {
      ...state,
      searchResults: results,
      images: results.images,
    };
  } catch (error) {
    console.log("Search Agent Error : ", error);
    return {
      ...state,
      searchResults: [],
      images: [],
    };
  }
};
