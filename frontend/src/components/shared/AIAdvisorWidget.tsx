"use client";
import { useState } from "react";
import { CareerAdvisorChat } from "@/components/ai-agent/CareerAdvisorChat";
export function AIAdvisorWidget() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-primary-600 text-white shadow-xl flex items-center justify-center text-2xl z-50 hover:bg-primary-700 transition-colors">
          ðŸ¤–
        </button>
      )}
      <CareerAdvisorChat isOpen={open} onClose={() => setOpen(false)} />
    </>
  );
}
