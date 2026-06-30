import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Sparkles, BrainCircuit, Navigation, Info, ShieldCheck, MapPin } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'model',
      text: "Affirmative, Sentinel. CivicEye AI Assistant online. I can guide you through the Incident Map, GPS Telemetry calibration, Impact Dashboard metrics, or show you how to compile project documentation on Google Docs. What coordinates can I help you clear?",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: 'user',
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Map history format for Gemini backend
      const history = messages
        .filter((m) => m.id !== 'init')
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, history }),
      });

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: Math.random().toString(),
        role: 'model',
        text: data.text || "I apologize, my satellite uplink experienced a brief drift. Please retry your navigation query.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error('Chat API Error:', error);
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        role: 'model',
        text: "Signal failure. Check that server.ts has loaded your GEMINI_API_KEY. Directing telemetry to default protocols.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestionChips = [
    { label: "📍 Interactive Map", query: "How do I navigate and use the active situational map?" },
    { label: "⚠️ Report Pothole", query: "Where do I report a pothole or other civic deviances?" },
    { label: "📊 Impact Stats", query: "Where are the impact analytics and resolved timelines?" },
    { label: "🏆 Google Docs XP", query: "How do I compile the project spec on Google Docs for bonus XP?" },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none">
      {/* Floating Action Button */}
      <motion.button
        id="ai-chat-trigger"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 bg-gradient-to-br from-[#E2231A] to-[#8B3A8B] hover:from-[#ff3b32] hover:to-[#a344a3] rounded-full flex items-center justify-center text-white shadow-[0_8px_32px_rgba(226,35,26,0.3)] border border-white/20 cursor-pointer relative group"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <X key="close" className="w-6 h-6" />
          ) : (
            <div className="relative">
              <BrainCircuit key="chat" className="w-6 h-6 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-black animate-ping" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-black" />
            </div>
          )}
        </AnimatePresence>

        {/* Tooltip on hover */}
        {!isOpen && (
          <div className="absolute right-16 px-3 py-1.5 bg-black border border-white/10 text-[9px] font-mono font-bold tracking-widest text-white uppercase rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-xl pointer-events-none">
            AI TACTICAL SENTINEL
          </div>
        )}
      </motion.button>

      {/* Chat Window Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            className="absolute bottom-18 right-0 w-[350px] sm:w-[400px] h-[520px] bg-[#120202]/95 border border-[#E2231A]/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden backdrop-blur-md"
          >
            {/* Header Panel */}
            <div className="bg-gradient-to-r from-[#120202] to-[#220505] border-b border-white/10 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#E2231A]/10 border border-[#E2231A]/30 flex items-center justify-center">
                  <BrainCircuit className="w-4 h-4 text-[#E2231A] animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-black text-xs text-white uppercase tracking-wider">AI COCKPIT SENTINEL</span>
                    <span className="text-[7px] font-mono bg-emerald-500/10 text-emerald-400 px-1 py-0.2 rounded border border-emerald-500/20 uppercase font-extrabold animate-pulse">LIVE LINK</span>
                  </div>
                  <span className="text-[7px] font-mono text-gray-500 uppercase block">AUTONOMOUS NAVIGATION MATRIX</span>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/5 rounded-full transition-colors text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Disclaimer Bar */}
            <div className="bg-[#E2231A]/5 border-b border-[#E2231A]/10 px-4 py-1.5 flex items-center gap-1.5 text-gray-400">
              <Info className="w-3 h-3 text-[#E2231A] shrink-0" />
              <span className="font-mono text-[7.5px] tracking-wide uppercase">ASK HOW TO REPORT HAZARDS, ACCESS GRAPH METRICS OR SYNC GOOGLE AUTHS</span>
            </div>

            {/* Messages Log Scroller */}
            <div
              ref={scrollRef}
              className="flex-1 p-4 overflow-y-auto space-y-3.5 scrollbar-thin scrollbar-thumb-white/5"
            >
              {messages.map((msg) => {
                const isAI = msg.role === 'model';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isAI ? 'justify-start' : 'justify-end'} items-start gap-2.5`}
                  >
                    {isAI && (
                      <div className="w-6 h-6 rounded-full bg-[#E2231A]/20 border border-[#E2231A]/40 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles className="w-3 h-3 text-amber-400" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg p-3 text-[11px] leading-relaxed font-sans ${
                        isAI
                          ? 'bg-white/5 border border-white/10 text-gray-300'
                          : 'bg-[#E2231A]/20 border border-[#E2231A]/30 text-white'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      <span className="text-[7px] font-mono text-gray-500 block text-right mt-1.5">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex justify-start items-center gap-2.5 pl-1.5">
                  <div className="w-6 h-6 rounded-full bg-[#E2231A]/10 border border-[#E2231A]/20 flex items-center justify-center animate-spin">
                    <Sparkles className="w-3 h-3 text-[#E2231A]" />
                  </div>
                  <span className="font-mono text-[8px] text-[#E2231A] tracking-widest uppercase animate-pulse">COMPUTING PATHWAYS...</span>
                </div>
              )}
            </div>

            {/* Suggestion Chips */}
            <div className="p-3 border-t border-white/5 bg-black/20 flex flex-wrap gap-1.5 justify-center">
              {suggestionChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(chip.query)}
                  className="px-2.5 py-1.5 bg-white/5 hover:bg-[#E2231A]/10 border border-white/5 hover:border-[#E2231A]/30 rounded text-[8.5px] font-mono text-gray-400 hover:text-white uppercase tracking-wider transition-all duration-300 cursor-pointer"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Input Action Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="p-4 border-t border-white/10 bg-[#120202] flex gap-2 items-center"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask AI Cockpit Navigator..."
                className="flex-1 bg-black text-white text-xs px-3 py-2.5 rounded border border-white/10 focus:border-[#E2231A] focus:outline-none font-sans"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="p-2.5 bg-[#E2231A] hover:bg-[#ff3b32] text-white rounded transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
