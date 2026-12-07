import { createSlice } from "@reduxjs/toolkit";

const messageSlice = createSlice({
  name: "message",
  initialState: {
    messages: [],
    selectedArtifact: null,
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    setSelectedArtifact: (state, action) => {
      state.selectedArtifact = action.payload;
    },
  },
});

export const { setMessages, addMessage, setSelectedArtifact } = messageSlice.actions;
export default messageSlice.reducer;
