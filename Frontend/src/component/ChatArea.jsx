import ChatInput from "./ChatInput";
import Nav from "./Nav";
import MessageList from "./MessageList";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getMessags } from "../features/getMessages";
import { setMessages, setSelectedArtifact } from "../redux/messageSlice";

const ChatArea = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);

  const dispatch = useDispatch();
  useEffect(() => {
    const getMesg = async () => {
      if (selectedConversation) {
        const data = await getMessags(selectedConversation?.id);
        dispatch(setMessages(data));
        const allArtifacts = data.flatMap((msg)=>msg.artifacts || [])
        dispatch(setSelectedArtifact(allArtifacts.at(-1))??null)
      }
    };

    getMesg();
  }, [selectedConversation]);

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <MessageList />
      <ChatInput />
    </div>
  );
};

export default ChatArea;
