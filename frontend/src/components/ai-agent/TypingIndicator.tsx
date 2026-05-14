"use client";
export function TypingIndicator() {
  return (
    <div className="flex justify-start gap-3">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex-shrink-0 flex items-center justify-center text-sm">ðŸ¤–</div>
      <div className="bg-slate-100 dark:bg-slate-700 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-slate-400 animate-typing-dot"/>
          <div className="w-2 h-2 rounded-full bg-slate-400 animate-typing-dot [animation-delay:0.2s]"/>
          <div className="w-2 h-2 rounded-full bg-slate-400 animate-typing-dot [animation-delay:0.4s]"/>
        </div>
      </div>
    </div>
  );
}
