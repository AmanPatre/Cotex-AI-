import React, { useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Check, Copy } from 'lucide-react'

const CodeBlock = ({ language, value }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/[0.08] bg-[#1e1e1e]">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#252526] border-b border-white/[0.06] text-xs text-slate-400">
        <span className="font-mono lowercase">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer bg-transparent border-none p-0"
        >
          {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={vscDarkPlus}
        PreTag="div"
        customStyle={{
          margin: 0,
          padding: '0.85rem 1rem',
          background: '#1e1e1e',
          fontSize: '13px',
          lineHeight: '1.6',
        }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  )
}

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
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || '')
    const codeText = String(children).replace(/\n$/, '')
    const isBlock = Boolean(match) || String(children).includes('\n')

    if (isBlock) {
      return <CodeBlock language={match?.[1] || 'text'} value={codeText} />
    }

    return (
      <code className="bg-white/[0.08] rounded px-1.5 py-0.5 text-[13px]" {...props}>
        {children}
      </code>
    )
  },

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

const MessageBubble = ({ role, content, images = [] }) => {
  const isUser = role === "user"
  const validImages = Array.isArray(images)
    ? images
        .map((img) => (typeof img === "string" ? { url: img } : img))
        .filter((img) => img?.url)
    : []

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`w-fit max-w-[90%] sm:max-w-[82%] md:max-w-[72%] min-w-0
        px-3.5 sm:px-4 py-2.5 rounded-2xl break-words leading-relaxed text-[14px] sm:text-[15px]
        ${isUser
          ? "bg-gradient-to-br from-indigo-500 to-violet-700 text-white rounded-tr-sm whitespace-pre-wrap"
          : "bg-white/[0.04] border border-white/[0.08] text-slate-200 rounded-tl-sm"
        }`}>
        {validImages.length > 0 && (
          <div className={`grid gap-2 mb-3 ${validImages.length === 1 ? "grid-cols-1" : "grid-cols-2 sm:grid-cols-3"}`}>
            {validImages.map((img, idx) => (
              <a
                key={`${img.url}-${idx}`}
                href={img.url}
                target="_blank"
                rel="noreferrer"
                className="block overflow-hidden rounded-xl border border-white/10 bg-black/30 hover:border-indigo-400/50 transition-colors"
              >
                <img
                  src={img.url}
                  alt={img.description || `Search result ${idx + 1}`}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.closest("a").style.display = "none"
                  }}
                  className="w-full h-36 object-cover"
                />
              </a>
            ))}
          </div>
        )}
        {isUser
          ? content
          : <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{content}</Markdown>}
      </div>
    </div>
  )
}

export default MessageBubble
