import { searchTool } from "../config/tavily.js";
export const search = async (state) => {
  try {
    const results = await searchTool.invoke({
      query: state.prompt,
    });
    console.log(results);

    return {
        ...state, searchResults:results ,
        images:results.images
    }
  } catch (error) {
    console.log("Search Agent Error : ", error);
    return {
        ...state ,
        searchResults:[] ,
        images:[]
    }
  }
};
