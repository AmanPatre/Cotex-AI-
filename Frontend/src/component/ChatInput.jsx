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
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import React from "react";
import { sendMessage } from "../features/sendMessage";
import { createConversation } from "../features/createConversation";
import { useDispatch, useSelector } from "react-redux";
import getCurrentUser from "../features/getCurrentUser.js";
import { setUserData } from "../redux/userSlice.js";
import {
  addConversation,
  setSelectConversation,
} from "../redux/conversationSlice";
import {
  addMessage,
  setIsGenerating,
  setSelectedArtifact,
} from "../redux/messageSlice";
import { useRef } from "react";

const ChatInput = () => {
  const [value, setValue] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("auto");
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages, isGenerating } = useSelector((state) => state.message);
  const fileref = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const dispatch = useDispatch();

  const handleSendMessage = async () => {
    const trimmed = value.trim();
    if (!trimmed || isGenerating) return;
    try {
      let convoId = selectedConversation?.id;
      let newConv = null;

      if (!convoId) {
        newConv = await createConversation();
        if (!newConv?.id) return;
        convoId = newConv.id;
        dispatch(addConversation(newConv));
      }

      const formdata = new FormData();
      formdata.append("prompt", trimmed);
      formdata.append("conversationId", convoId);
      formdata.append("agent", selectedAgent);
      if (selectedFile) {
        formdata.append("file", selectedFile);
      }

      dispatch(addMessage({ role: "user", content: trimmed }));
      setValue("");
      dispatch(setIsGenerating(true));
      const data = await sendMessage(formdata);
      setSelectedFile(null);
      if (fileref.current) fileref.current.value = "";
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
      if (newConv) {
        dispatch(setSelectConversation(newConv));
      }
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
    <div className="w-full overflow-hidden px-2.5 sm:px-3 md:px-5 py-2.5 sm:py-4 border-t border-white/[0.06] bg-[#0d0f14] shrink-0">
      <div className="flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] rounded-2xl px-3 sm:px-4 pt-3 pb-2.5 sm:pt-3.5 sm:pb-3">
        <div className="flex w-full gap-1.5 sm:gap-2 overflow-x-auto sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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

        {selectedFile && (
          <div className="my-2">
            <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
              {selectedFile?.type === "application/pdf" ? (
                <FileText size={16} className="text-red-400 shrink-0" />
              ) : (
                selectedFile.type.startsWith("image/") && (
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    className="h-10 w-10 rounded-xl object-cover shrink-0"
                  />
                )
              )}

              <div className="min-w-0">
                <p className="text-xs text-white truncate max-w-[160px] sm:max-w-[240px]">{selectedFile?.name}</p>
                <p className="text-[10px] text-slate-500">
                  {Math.ceil(selectedFile.size / 1024)}KB
                </p>
              </div>
              <button
                className="ml-2 shrink-0"
                onClick={() => {
                  setSelectedFile(null);
                  fileref.current.value = "";
                }}
              >
                <X size={14} className="text-slate-500 hover:text-white" />
              </button>
            </div>
          </div>
        )}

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
            <input
              type="file"
              accept=".pdf, image/*"
              hidden
              ref={fileref}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setSelectedFile(file);
                }
              }}
            />
            <button
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer"
              onClick={() => fileref.current.click()}
            >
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
