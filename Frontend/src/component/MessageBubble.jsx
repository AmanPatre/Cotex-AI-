import React from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Tailwind's reset strips default styles, so each Markdown element is styled here
const markdownComponents = {
  h1: (props) => <h1 className="text-xl font-semibold mt-4 mb-2 first:mt-0" {...props} />,
  h2: (props) => <h2 className="text-lg font-semibold mt-4 mb-2 first:mt-0" {...props} />,
  h3: (props) => <h3 className="text-base font-semibold mt-3 mb-1.5 first:mt-0" {...props} />,
  p: (props) => <p className="my-2 first:mt-0 last:mb-0" {...props} />,
  ul: (props) => <ul className="list-disc pl-5 my-2 space-y-1" {...props} />,
  ol: (props) => <ol className="list-decimal pl-5 my-2 space-y-1" {...props} />,
  a: (props) => <a className="text-indigo-400 underline hover:text-indigo-300" target="_blank" rel="noreferrer" {...props} />,
  blockquote: (props) => <blockquote className="border-l-2 border-white/20 pl-3 my-2 text-slate-400" {...props} />,
  hr: () => <hr className="my-4 border-white/10" />,
  pre: (props) => <pre className="bg-black/40 border border-white/[0.08] rounded-lg p-3 my-2 overflow-x-auto text-[13px]" {...props} />,
  code: ({ className, ...props }) =>
    className
      ? <code className={className} {...props} />  // inside a fenced block (has language-xxx)
      : <code className="bg-white/[0.08] rounded px-1.5 py-0.5 text-[13px]" {...props} />,

  // wide tables scroll sideways inside the bubble instead of being cut off
  table: (props) => (
    <div className="my-3 overflow-x-auto rounded-lg border border-white/[0.08]">
      <table className="w-full border-collapse text-sm" {...props} />
    </div>
  ),
  thead: (props) => <thead className="bg-white/[0.05]" {...props} />,
  th: (props) => <th className="px-3 py-2 text-left font-semibold border-b border-white/[0.08] whitespace-nowrap" {...props} />,
  td: (props) => <td className="px-3 py-2 border-b border-white/[0.05] align-top" {...props} />,
}

const MessageBubble = ({ role, content }) => {
  const isUser = role === "user"
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`w-fit max-w-[92vw] md:max-w-[72%] min-w-0
        px-4 py-2.5 rounded-2xl break-words leading-relaxed
        ${isUser
          ? "bg-gradient-to-br from-indigo-500 to-violet-700 text-white rounded-tr-sm whitespace-pre-wrap"
          : "bg-white/[0.04] border border-white/[0.08] text-slate-200 rounded-tl-sm"
        }`}>
        {isUser
          ? content
          : <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{content}</Markdown>}
      </div>
    </div>
  )
}

export default MessageBubble
