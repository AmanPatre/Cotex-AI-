import axios from "axios";

// Fetches the conversation history from the chat service.
// Returns an array of { role, content }, or null if the request failed.
export const getMessages = async (convoId, userId) => {
  try {
    const { data } = await axios.get(
      `${process.env.CHAT_SERVICE}/get-messages/${convoId}`,
      { headers: { "x-user-id": userId } },
    );

    return (data?.message ?? []).map(({ role, content }) => ({
      role,
      content,
    }));
  } catch (error) {
    console.error("getMessages error:", error.response?.data ?? error.message);
    return null;
  }
};
