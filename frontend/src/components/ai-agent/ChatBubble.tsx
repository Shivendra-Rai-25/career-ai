"use client";
interface ChatBubbleProps { message: {id:string;sender:string;text:string;timestamp:string} }
export function ChatBubble({ message }: ChatBubbleProps) {
  const isBot = message.sender === "bot";
  return (
    <div className={`flex ${isBot?"justify-start":"justify-end"} gap-3`}>
      {isBot && <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex-shrink-0 flex items-center justify-center text-sm">ðŸ¤–</div>}
      <div className={`max-w-[80%] px-4 py-3 rounded-2xl ${isBot?"bg-slate-100 dark:bg-slate-700 rounded-tl-sm":"bg-primary-600 text-white rounded-tr-sm"}`}>
        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
        <span className="text-[10px] opacity-50 mt-1 block">{new Date(message.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span>
      </div>
      {!isBot && <div className="w-8 h-8 rounded-full bg-slate-300 dark:bg-slate-600 flex-shrink-0 flex items-center justify-center text-sm">ðŸ‘¤</div>}
    </div>
  );
}
