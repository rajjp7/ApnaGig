"use client";
import { useState, useCallback, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";

export default function LowLiteracyToggle() {
  const [enabled, setEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => setMounted(true), []);

  const speakText = useCallback((text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const toggleAndSpeak = () => {
    const newState = !enabled;
    setEnabled(newState);
    
    if (newState) {
      document.documentElement.classList.add("low-literacy-mode");
      speakText("Accessibility mode on. Your score is 88. Loan eligible.");
    } else {
      document.documentElement.classList.remove("low-literacy-mode");
      speakText("Standard view activated.");
    }
  };

  if (!mounted) return null; // Avoid hydration mismatch on initial render

  return (
    <>
      <button 
        onClick={toggleAndSpeak}
        className={`px-4 py-2.5 flex items-center gap-2 rounded-full border transition-all text-xs font-semibold tracking-wider ${
          enabled ? "bg-white border-white text-black" : "bg-[#FAFAF9] border-gray-200 text-[#6B7280] hover:text-[#1A1A2E]"
        }`}
      >
        {enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        <span>{enabled ? "TTS ON" : "TTS OFF"}</span>
      </button>

      <style dangerouslySetInnerHTML={{__html: `
        .low-literacy-mode main { max-width: 100% !important; padding: 2rem !important; }
        .low-literacy-mode .grid { display: flex !important; flex-direction: column !important; gap: 32px !important; }
        .low-literacy-mode p, .low-literacy-mode span { font-size: 1.25rem !important; line-height: 1.8 !important; }
        .low-literacy-mode h1, .low-literacy-mode h2, .low-literacy-mode h3 { font-size: 2.5rem !important; text-transform: uppercase; }
        .low-literacy-mode svg { transform: scale(1.5); }
        .low-literacy-mode .text-[#6B7280], .low-literacy-mode .text-[#6B7280] { color: #d4d4d8 !important; }
      `}} />
    </>
  );
}
