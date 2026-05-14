"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { ChatBubble } from "./ChatBubble";
import { TypingIndicator } from "./TypingIndicator";
import { MatchCard } from "./MatchCard";
import { aiAgentService } from "@/services/aiAgentService";
import { useUserStore } from "@/store/userStore";
import { useAIAgentStore } from "@/store/aiAgentStore";

const QUESTIONS = [
  {id:"name_and_field",text:"Hey! Welcome to CareerAI. What's your name and what field do you work in?",parser:"name_and_field",placeholder:"e.g., I'm Sarah, a backend software engineer"},
  {id:"experience",text:"How many years of experience do you have?",parser:"experience",placeholder:"e.g., 4 years"},
  {id:"current_role",text:"What's your current job title?",parser:"current_role",placeholder:"e.g., Senior Backend Developer"},
  {id:"skills",text:"What are your top 3 skills? (autocomplete as you type)",parser:"skills",placeholder:"e.g., Java, Spring Boot, AWS",hasAutocomplete:true},
  {id:"work_mode",text:"Are you open to remote, hybrid, or on-site?",parser:"work_mode",options:["Remote only","Hybrid","On-site","Open to all"]},
  {id:"locations",text:"What locations are you targeting?",parser:"locations",placeholder:"e.g., San Francisco, Remote (US)"},
  {id:"salary",text:"Expected salary range? (private)",parser:"salary",placeholder:"e.g., $120,000 - $150,000"},
  {id:"search_status",text:"Actively looking, passively browsing, or exploring?",parser:"search_status",options:["Actively looking","Passively browsing","Just exploring"]},
  {id:"company_preference",text:"Preferred company size?",parser:"company_preference",options:["Startup","Mid-size","Enterprise","No preference"]},
  {id:"interests",text:"What domains excite you? (multi-select)",parser:"interests",isMultiSelect:true,options:["Backend","Frontend","Full Stack","DevOps","AI/ML","Data","Product","Management","Security","Mobile"]},
];

export function OnboardingAgent() {
  const [messages, setMessages] = useState([]);
  const [step, setStep] = useState(0);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [matches, setMatches] = useState([]);
  const [showMatches, setShowMatches] = useState(false);
  const [onboardingState, setOnboardingState] = useState({});
  const [skillSuggest, setSkillSuggest] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const endRef = useRef(null);
  const router = useRouter();
  const { setUserProfile } = useUserStore();
  const { sessionId, setSessionId } = useAIAgentStore();

  useEffect(() => { endRef.current?.scrollIntoView({behavior:"smooth"}); }, [messages]);

  useEffect(() => {
    const init = async () => {
      setTyping(true);
      const session = await aiAgentService.createSession();
      setSessionId(session.id);
      setTimeout(() => { addBot(QUESTIONS[0].text); setTyping(false); }, 1500);
    };
    init();
  }, []);

  const addBot = (text) => setMessages(prev=>[...prev,{id:`bot-${Date.now()}`,sender:"bot",text,timestamp:new Date().toISOString()}]);
  const addUser = (text) => setMessages(prev=>[...prev,{id:`user-${Date.now()}`,sender:"user",text,timestamp:new Date().toISOString()}]);

  const parseAndAdvance = async (userInput) => {
    const q = QUESTIONS[step];
    setTyping(true);
    const parsed = await aiAgentService.parseAnswer(sessionId, q.parser, userInput, step);
    setOnboardingState(prev=>({...prev,[q.parser]:parsed}));
    const next = step+1;
    if (next < QUESTIONS.length) {
      setTimeout(() => { addBot(QUESTIONS[next].text); setTyping(false); }, 1000);
    } else {
      setTimeout(() => completeOnboarding(), 800);
    }
    setStep(next); setInput(""); setSelectedOptions([]);
  };

  const completeOnboarding = async () => {
    addBot("Awesome! Let me search for your perfect matches... ðŸ”");
    setTyping(true);
    try {
      const matched = await aiAgentService.matchJobs(sessionId, onboardingState);
      setMatches(matched);
      await setUserProfile(onboardingState);
      setTimeout(() => {
        setTyping(false);
        addBot(`I found ${matched.length} jobs. Here are your top matches:`);
        setShowMatches(true);
      }, 2000);
    } catch { setTyping(false); addBot("Small hiccup, retrying..."); }
  };

  const handleSend = () => {
    const q = QUESTIONS[step];
    if (q.isMultiSelect && selectedOptions.length>0) {
      addUser(selectedOptions.join(", "));
      parseAndAdvance(selectedOptions.join(", "));
      return;
    }
    if (!input.trim()) return;
    addUser(input.trim());
    parseAndAdvance(input.trim());
  };

  const handleOption = (option) => {
    const q = QUESTIONS[step];
    if (q.isMultiSelect) {
      setSelectedOptions(prev=>prev.includes(option)?prev.filter(o=>o!==option):[...prev,option]);
    } else {
      setInput(option); addUser(option); parseAndAdvance(option);
    }
  };

  const handleSkillInput = async (value) => {
    setInput(value);
    if (value.length>1) {
      const sugg = await aiAgentService.getSkillSuggestions(value);
      setSkillSuggest(sugg);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
      <div className="flex items-center gap-4 px-6 py-4 border-b dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">ðŸ¤–</div>
        <div className="flex-1"><h2 className="font-semibold">CareerAI Advisor</h2><div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full" style={{width:`${(step/QUESTIONS.length)*100}%`}}/></div></div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map(m=><motion.div key={m.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}><ChatBubble message={m}/></motion.div>)}
        {typing && <TypingIndicator/>}
        {showMatches && (
          <div className="space-y-3 mt-4">
            {matches.slice(0,5).map((m,i)=><MatchCard key={m.jobId} match={m} index={i}/>)}
            <button onClick={()=>router.push("/dashboard")} className="btn-primary w-full mt-4">Go to Dashboard â€” See All {matches.length} Matches</button>
          </div>
        )}
        <div ref={endRef}/>
      </div>
      {step < QUESTIONS.length && (
        <div className="px-6 py-4 border-t dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
          {QUESTIONS[step]?.options && !QUESTIONS[step].isMultiSelect && (
            <div className="flex flex-wrap gap-2 mb-3">
              {QUESTIONS[step].options.map(o=><button key={o} onClick={()=>handleOption(o)} className="px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-primary-100 dark:hover:bg-primary-900 text-sm font-medium">{o}</button>)}
            </div>
          )}
          {QUESTIONS[step]?.isMultiSelect && (
            <div className="flex flex-wrap gap-2 mb-3">
              {QUESTIONS[step].options.map(o=><button key={o} onClick={()=>handleOption(o)} className={`px-4 py-2 rounded-full text-sm ${selectedOptions.includes(o)?"bg-primary-600 text-white":"bg-slate-100 dark:bg-slate-700"}`}>{o} {selectedOptions.includes(o)&&"âœ“"}</button>)}
              {selectedOptions.length>0 && <button onClick={handleSend} className="btn-primary ml-auto">Confirm</button>}
            </div>
          )}
          {!QUESTIONS[step]?.isMultiSelect && (
            <div className="flex gap-2 relative">
              <input ref={inputRef} value={input} onChange={e=>QUESTIONS[step]?.hasAutocomplete?handleSkillInput(e.target.value):setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')handleSend()}} placeholder={QUESTIONS[step]?.placeholder} className="input-field flex-1" autoFocus/>
              <button onClick={handleSend} disabled={!input.trim()} className="btn-primary disabled:opacity-50"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7"/></svg></button>
              {skillSuggest.length>0 && (
                <div className="absolute bottom-full mb-2 w-full bg-white dark:bg-slate-800 rounded-xl shadow-xl border overflow-hidden">
                  {skillSuggest.map(s=><button key={s} onClick={()=>{setInput(s);setSkillSuggest([]);}} className="w-full text-left px-4 py-2 hover:bg-primary-50">{s}</button>)}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
