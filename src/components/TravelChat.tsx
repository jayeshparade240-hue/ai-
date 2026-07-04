import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, User, Sparkles, AlertCircle, X, ChevronDown, ChevronUp } from "lucide-react";
import { ChatMessage } from "../types";

interface TravelChatProps {
  destination?: string;
  persona?: string;
  userId?: string;
}

const QUICK_QUESTIONS = [
  "Where should I eat?",
  "What should I avoid?",
  "Tell me a story about this place",
  "What's happening nearby tonight?",
  "What are some cash-only tips?",
];

export default function TravelChat({ destination, persona }: TravelChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom when messages update
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initial welcome message from AI based on selected persona & destination
  useEffect(() => {
    if (messages.length === 0) {
      const destName = destination || "your next destination";
      const personaName = persona || "Local Friend";
      setMessages([
        {
          userId: "system",
          role: "model",
          text: `Hello traveler! I am your AI cultural guide acting in **${personaName}** mode. Ask me anything about **${destName}**—whether you want local secret cafes, cultural tales, street food guidelines, or cash-only hacks!`,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  }, [destination, persona]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      userId: "user",
      role: "user",
      text: textToSend,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: messages,
          message: textToSend,
          destination,
          persona,
        }),
      });

      const data = await response.json();
      if (data.success && data.reply) {
        const aiMsg: ChatMessage = {
          userId: "model",
          role: "model",
          text: data.reply,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || "Failed to communicate with AI");
      }
    } catch (error: any) {
      console.error(error);
      const errMsg: ChatMessage = {
        userId: "system",
        role: "model",
        text: "I apologize, traveler. I seem to have run into a connection issue while pulling cultural insights. Please check if your GEMINI_API_KEY is configured correctly in secrets.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {/* Expanded Chat Box */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[500px] bg-white/90 backdrop-blur-xl border border-white/40 rounded-3xl shadow-2xl shadow-primary/20 flex flex-col mb-4 overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-primary text-on-primary px-5 py-4 flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-secondary-container" />
              <div>
                <h3 className="font-bold text-sm">AI Cultural Assistant</h3>
                <p className="text-[10px] text-white/85">
                  Mode: {persona || "Local Friend"} {destination ? `• ${destination}` : ""}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-white/10 rounded-full transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => {
              const isAi = msg.role === "model";
              return (
                <div
                  key={i}
                  className={`flex ${isAi ? "justify-start" : "justify-end"} items-start gap-2`}
                >
                  {isAi && (
                    <div className="w-7 h-7 rounded-lg bg-primary-fixed text-primary flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs ${
                      isAi
                        ? "bg-surface-container-low text-on-surface border border-outline-variant/20"
                        : "bg-primary text-on-primary"
                    }`}
                  >
                    {msg.text.split("\n").map((line, idx) => (
                      <p key={idx} className={idx > 0 ? "mt-1.5" : ""}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary-fixed text-primary flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-surface-container-low border border-outline-variant/20 rounded-2xl px-4 py-2.5 text-xs text-on-surface-variant flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions suggestion */}
          <div className="p-3 border-t border-outline-variant/10 bg-surface-container-low/30 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2">
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                disabled={loading}
                className="px-3 py-1.5 bg-white/60 hover:bg-white text-[10px] font-semibold text-on-surface-variant rounded-full border border-outline-variant/30 transition-all inline-block hover:border-primary shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="p-3 bg-white/70 border-t border-outline-variant/10 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about the local culture..."
              className="flex-grow bg-surface-container/50 border border-outline-variant/20 rounded-xl py-2 px-3 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 bg-primary text-on-primary rounded-xl hover:bg-primary-container disabled:opacity-50 transition-all shadow-md"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-primary text-on-primary shadow-xl shadow-primary/20 hover:scale-105 transition-all flex items-center justify-center relative border border-white/10 group"
      >
        <MessageSquare className="w-6 h-6 group-hover:rotate-6 transition-transform" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-secondary-container rounded-full ring-2 ring-background animate-pulse" />
      </button>
    </div>
  );
}
