import { Code2, Menu, MessageSquare } from 'lucide-react'
import React from 'react'
import { useSelector } from 'react-redux'

const Nav = ({ onOpenSidebar, onOpenArtifact }) => {

    const {selectedConversation} = useSelector(state => state.conversation)
    const {messages, selectedArtifact}=useSelector(state=>state.message)
    
  return (
    <div className={`h-14 shrink-0 items-center gap-2.5 px-3 sm:px-5 border-b border-white/[0.06] bg-[#0d0f14] ${selectedConversation ? "flex" : "flex lg:hidden"}`}>
      <button
        type='button'
        onClick={onOpenSidebar}
        aria-label='Open sidebar'
        className='lg:hidden flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors bg-transparent border-none cursor-pointer shrink-0'
      >
        <Menu size={18} />
      </button>

      {selectedConversation ? (
        <>
          <div className='flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 shrink-0'>
            <MessageSquare size={13} className="text-indigo-400"/>
          </div>
          <div className='text-[14px] font-semibold text-slate-100 tracking-tight truncate min-w-0 flex-1'>
            {selectedConversation?.title || "New Chat"}
          </div>
          <div className='hidden sm:inline-flex text-[10px] font-medium text-slate-600 bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0'>
            {messages?.length} Messages
          </div>
        </>
      ) : (
        <div className='text-[15px] font-semibold text-slate-100 tracking-tight flex-1'>
          CortexAI
        </div>
      )}

      {selectedArtifact && (
        <button
          type='button'
          onClick={onOpenArtifact}
          aria-label='Open artifact preview'
          className='lg:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors cursor-pointer shrink-0'
        >
          <Code2 size={14} />
          <span className='hidden sm:inline'>Code</span>
        </button>
      )}
    </div>
  )
}   

export default Nav
