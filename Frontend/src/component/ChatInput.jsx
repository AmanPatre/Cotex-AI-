import {
  Code2,
  FileText,
  Globe,
  ImageIcon,
  MessageSquare,
  Mic,
  Paperclip,
  Presentation,
  Send,
  Zap,
} from "lucide-react";
import { useState } from "react";
import React from "react";
import { sendMessage } from "../features/sendMessage";
import { useDispatch, useSelector } from "react-redux";
import getCurrentUser from "../features/getCurrentUser.js";
import { setUserData } from "../redux/userSlice.js";
import { addMessage, setIsGenerating, setSelectedArtifact } from "../redux/messageSlice";

const ChatInput = () => {
  const [value, setValue] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("auto");
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages, isGenerating } = useSelector((state) => state.message);
  const dispatch = useDispatch();

  const handleSendMessage = async () => {
    const trimmed = value.trim();
    if (!trimmed || isGenerating) return;
    try {
      const payload = {
        prompt: trimmed,
        convoId: selectedConversation?.id,
        agent: selectedAgent,
      };
      dispatch(addMessage({ role: "user", content: trimmed }));
      setValue("");
      dispatch(setIsGenerating(true));
      const data = await sendMessage(payload);
      if (!data) return;
      const artifacts = data.artifacts
        ? Array.isArray(data.artifacts)
          ? data.artifacts
          : [data.artifacts]
        : [];
      dispatch(
        addMessage({
          role: "assistant",
          content: data.answer,
          images: data.images,
          artifacts,
        }),
      );
      if (artifacts.length > 0) {
        dispatch(setSelectedArtifact(artifacts[0]));
      }
      const updatedUser = await getCurrentUser();
      if (updatedUser) {
        dispatch(setUserData(updatedUser));
      }
      console.log(data);
    } catch (error) {
      const msg = error.response?.data?.message;
      if (msg) {
        dispatch(addMessage({ role: "assistant", content: msg }));
      }
      console.log(error);
    } finally {
      dispatch(setIsGenerating(false));
    }
  };
  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto",
    },

    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat",
    },

    {
      id: "coding",
      icon: Code2,
      label: "Coding",
    },

    {
      id: "pdf",
      icon: FileText,
      label: "PDF",
    },

    {
      id: "ppt",
      icon: Presentation,
      label: "PPT",
    },

    {
      id: "imageGen",
      icon: ImageIcon,
      label: "Image",
    },

    {
      id: "search",
      icon: Globe,
      label: "Search",
    },
  ];
  return (
    <div className="w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/[0.06] bg-[#0d0f14]">
      <div className="flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] rounded-2xl px-4 pt-3.5 pb-3">
        <div className="flex w-[80%] gap-2 pr-2 flex-wrap">
          {agents.map((agent) => {
            const isActive = selectedAgent === agent.id;
            const Icon = agent.icon;
            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgent(agent.id)}
                className={`
            flex-shrink-0
            cursor-pointer
            inline-flex
            items-center
            gap-1.5
            px-3
            py-2
            rounded-full
            text-xs
            font-medium
            border
            transition-all

            ${
              isActive
                ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white border-transparent shadow-[0_1px_8px_rgba(99,102,241,.35)]"
                : "bg-white/[0.03] text-slate-400 border-white/[0.06] hover:bg-white/[0.07]"
            }
          `}
              >
                <Icon size={14} />
                {agent.label}
              </div>
            );
          })}
        </div>
        <textarea
          disabled={isGenerating}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          placeholder="Ask Anything..."
          className="w-full bg-transparent outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden disabled:opacity-50"
          rows={1}
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer">
              <Paperclip size={16} />
            </button>
            <button className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer">
              <Mic size={16} />
            </button>
          </div>
          <button
            disabled={!value.trim() || isGenerating}
            onClick={handleSendMessage}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border-none cursor-pointer transition-all duration-150 ${value.trim() && !isGenerating ? "bg-linear-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white" : "bg-white/[0.05] text-slate-600 cursor-not-allowed"}`}
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;
