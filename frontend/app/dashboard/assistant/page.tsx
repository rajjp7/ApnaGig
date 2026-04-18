"use client";
import { useState } from "react";
import Link from 'next/link';
import { ArrowLeft, Send, Sparkles } from 'lucide-react';

export default function AssistantPage() {
  const [messages, setMessages] = useState([
    { role: "system", content: "I am your RAG Financial Assistant. I have secure pipeline access to your localized gig datastream. How can I assist you with your professional identity today?" }
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setInput("");

    // Simulate RAG response based on dataset context
    setTimeout(() => {
      let reply = "Based on your aggregated metrics, I recommend consolidating your Swiggy and Zomato nodes to maximize verification score.";
      if (userMsg.toLowerCase().includes("loan")) {
        reply = "Looking at your verified income of ₹42,568 over 141 active hours, our algorithmic model flags you as highly eligible for micro-institutional loans up to ₹50,000. I recommend generating a ZKP Verification token for your bank.";
      }
      setMessages(prev => [...prev, { role: "system", content: reply }]);
    }, 1500);
  };

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-4xl h-[calc(100vh-80px)] flex flex-col">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-6 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="flex-1 bg-[#FAFAF9] border border-gray-200 rounded-3xl flex flex-col overflow-hidden shadow-2xl">
         <header className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAFAF9]/20">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
               <Sparkles className="w-5 h-5 text-black" />
             </div>
             <div>
               <h2 className="text-[#1A1A2E] font-medium">RAG Assistant Notebook</h2>
               <p className="text-[#6B7280] text-xs mt-0.5">NLP-powered contextual data interrogation.</p>
             </div>
           </div>
         </header>

         <div className="flex-1 overflow-y-auto p-6 space-y-6">
           {messages.map((m, i) => (
             <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
               <div className={`max-w-[70%] p-4 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-white text-black rounded-br-none' : 'bg-[#FAFAF9] border border-gray-200 text-[#1A1A2E] rounded-bl-none'}`}>
                 {m.content}
               </div>
             </div>
           ))}
         </div>

         <div className="p-4 bg-[#FAFAF9] border-t border-gray-100">
           <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="flex items-center gap-3 bg-[#FAFAF9] border border-gray-200 rounded-full p-2 pl-6">
             <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask about loan eligibility, stats, or visibility..." 
                className="flex-1 bg-transparent border-none text-[#1A1A2E] text-sm outline-none placeholder:text-[#6B7280]"
             />
             <button type="submit" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black hover:bg-zinc-200 transition-colors">
               <Send className="w-4 h-4 ml-0.5" />
             </button>
           </form>
         </div>
      </div>
    </main>
  );
}
