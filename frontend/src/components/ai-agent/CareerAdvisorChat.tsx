"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChatBubble } from "./ChatBubble";
import { TypingIndicator } from "./TypingIndicator";
import { aiAgentService } from "@/services/aiAgentService";
import { useAIAgentStore } from "@/store/aiAgentStore";

const SUGGESTED_PROMPTS = [
  "Find me jobs that offer visa sponsorship in Germany",
  "What skills am I missing for a Senior Product Manager role?",
  "Show me companies hiring React developers with less than 50 applicants",
];

interface CareerAdvisorChatProps { isOpen: boolean; onClose: () => void; }

export function CareerAdvisorChat({ isOpen, onClose }: CareerAdvisorChatProps) {
  const [messages, setMessages] = useState([{id:"welcome",sender:"bot",text:"Hey! I'm your Career Advisor. Ask me anything about jobs, skills, or your career. ðŸ‘‹",timestamp:new Date().toISOString()}]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const { sessionId } = useAIAgentStore();

  const scrollDown = useCallback(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), []);
  useEffect(() => scrollDown(), [messages, scrollDown]);

  const send = async (text: string) => {
    if (!text.trim()) return;
    const userMsg = {id:`user-${Date.now()}`,sender:"user",text:text.trim(),timestamp:new Date().toISOString()};
    setMessages(prev=>[...prev,userMsg]); setInput(""); setTyping(true);
    try {
      const res = await aiAgentService.sendMessage(sessionId??"", text.trim());
      setMessages(prev=>[...prev,{id:`bot-${Date.now()}`,sender:"bot",text:res.text,timestamp:new Date().toISOString()}]);
    } catch { setMessages(prev=>[...prev,{id:`bot-${Date.now()}`,sender:"bot",text:"Sorry, something went wrong.",timestamp:new Date().toISOString()}]); }
    finally { setTyping(false); }
  };

  if (!isOpen) return null;
  return (
    <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.95}} className="fixed bottom-20 right-6 w-[420px] h-[600px] max-h-[80vh] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border dark:border-slate-700 flex flex-col overflow-hidden z-50">
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div><h3 className="font-semibold">Career Advisor</h3><p className="text-xs text-white/70">AI-powered career guidance</p></div>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg></button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length<=1 && (
          <div className="mt-4">
            <p className="text-xs text-slate-400 mb-2 uppercase tracking-wide">Suggested questions</p>
            {SUGGESTED_PROMPTS.map(p=><button key={p} onClick={()=>send(p)} className="w-full text-left text-sm p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/30 border dark:border-slate-600">{p}</button>)}
          </div>
        )}
        {messages.map(msg=><ChatBubble key={msg.id} message={msg}/>)}
        {typing && <TypingIndicator/>}
        <div ref={endRef}/>
      </div>
      <div className="p-4 border-t dark:border-slate-700">
        <div className="flex gap-2">
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(input)}}} placeholder="Ask me anything..." className="input-field flex-1 text-sm"/>
          <button onClick={()=>send(input)} disabled={!input.trim()} className="btn-primary !px-4 disabled:opacity-50"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7"/></svg></button>
        </div>
      </div>
    </motion.div>
  );
}
