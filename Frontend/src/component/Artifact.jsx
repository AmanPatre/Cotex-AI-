import {
  Check,
  Code,
  Code2,
  Copy,
  Eye,
  PanelRight,
  PanelRightClose,
  PanelRightOpen,
  X,
} from "lucide-react";
import React from "react";
import { useSelector } from "react-redux";
import { useState } from "react";
import { useEffect } from "react";
import { easeInOut, motion } from "motion/react";
import Editor, { DiffEditor, useMonaco, loader } from "@monaco-editor/react";


const getLanguage = (filename = "") => {
  const ext = filename.split(".").pop()?.toLowerCase();
  const map = {
    html: "html",
    css: "css",
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    json: "json",
    py: "python",
    cpp: "cpp",
    cc: "cpp",
    c: "c",
    h: "cpp",
    hpp: "cpp",
    java: "java",
    go: "go",
    rs: "rust",
    md: "markdown",
    sql: "sql",
    
  };
  return map[ext] || "plaintext";
};

function Artifact({ isOpen = false, onClose }) {
  const { selectedArtifact } = useSelector((state) => state.message);
  const [collapse, setCollapse] = useState(false);
  const [tab, setTab] = useState("code");
  const [activeFile, setActiveFile] = useState(0);
    const [copied, setCopied] = useState(false)

  

  if (!selectedArtifact) return null;

  const currentFile = selectedArtifact.files?.[activeFile];
  const htmlFile = selectedArtifact.files?.find((f) => f.name === "index.html");
  const cssFile = selectedArtifact.files?.find((f) => f.name === "style.css");
  const scriptFile = selectedArtifact.files?.find(
    (f) => f.name === "script.js",
  );

  const canPreview = Boolean(htmlFile);

  const previewDoc = `
  <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
   ${cssFile?.content || ""}
    </style>
</head>
<body>
${htmlFile?.content || ""}

<script>
${scriptFile?.content || ""}
  
</script>    
</body>
</html>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFile?.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }

  return (
    <motion.div
      initial={{ width: 400 }}
      animate={{ width: collapse ? 48 : 400 }}
      transition={{
        duration: 0.25,
        ease: easeInOut,
      }}
      className={`${
        isOpen ? "fixed inset-0 z-50 !w-full flex" : "hidden"
      } lg:static lg:flex h-dvh lg:h-full border-l border-white/[0.06] bg-[#0d0f14] flex-col overflow-hidden shrink-0`}
    >
      {!collapse || isOpen ? (
        <div className="flex flex-col h-full bg-[#0d0f14]">
          <div className="h-14 px-3 sm:px-4 border-b border-white/[0.06] flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => setCollapse(true)}
              className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0"
            >
              <PanelRightClose size={16} />
            </button>
            {isOpen && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close artifact preview"
                className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors bg-transparent border-none cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            )}

            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="flex items-center justify-center w-6 h-6 rounded-md bg-indigo-500/10 border border-indigo-500/20 shrink-0">
                <Code className="text-indigo-400" size={12} />
              </div>
              <div className="text-[13px] font-medium text-slate-200 truncate">
                {selectedArtifact.title}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] rounded-lg transition-colors duration-150 bg-transparent border-none cursor-pointer">
               {copied ? (<Check size={15}></Check>) : (<Copy size={15}  onClick={handleCopy}/>)}
              </button>
            </div>
            {canPreview && (
              <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg">
                <button
                  onClick={() => setTab("code")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150
                  ${tab === "code" ? "bg-indigo-500 text-white" : "text-slate-500 hover:text-slate-200"}`}
                >
                  <Code2 size={11} />
                  Code
                </button>
                <button
                  onClick={() => setTab("preview")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150
                  ${tab === "preview" ? "bg-indigo-500 text-white" : "text-slate-500 hover:text-slate-200"}`}
                >
                  <Eye size={11} />
                  Preview
                </button>
              </div>
            )}
          </div>

          {tab === "code" && (
            <div className="flex h-auto border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
              {selectedArtifact.files.map((f, index) => (
                <button
                  onClick={() => setActiveFile(index)}
                  className={`px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 border-r border-white/[0.05] relative cursor-pointer bg-transparent   ${activeFile === index ? "text-indigo-400" : "text-slate-500 hover:text-slate-300"}`}
                >
                  {f.name}
                  {activeFile === index && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-500 rounded-t-full" />
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 overflow-hidden">
            {tab == "preview" && canPreview ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full"
              >
                <iframe
                  title="preview"
                  srcDoc={previewDoc}
                  sandbox="allow-scripts"
                  className="w-full h-full bg-white"
                ></iframe>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full"
              >
                <Editor
                  height="100%"
                  theme="vs-dark"
                  language={getLanguage(currentFile?.name)}
                  value={currentFile?.content || ""}
                />
              </motion.div>
            )}
          </div>
        </div>
      ) : (
        <div className="h-14 flex items-center justify-center">
          <button
            onClick={() => setCollapse(false)}
            className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer"
          >
            <PanelRightOpen size={16} />
          </button>
        </div>
      )}
    </motion.div>
  );
}

export default Artifact;
