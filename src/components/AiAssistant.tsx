import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, X, Minimize2, Maximize2, RefreshCw, Layers } from "lucide-react";
import { AISession } from "../types";

interface AiAssistantProps {
  onRefreshIndex?: () => void;
}

export default function AiAssistant({ onRefreshIndex }: AiAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<AISession[]>([
    {
      id: "m-welcome",
      role: "model",
      text: "### Welcome to KNOWDEX Contextual Intelligence Hub!\nI am your grounded semantic synthesizer. I analyze all indexed files, Slack threads, and social clippings on-the-fly.\n\nType a question or select a quick query below to inspect metrics, action items, or connections.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    { label: "Summarize Q3 budget specs", query: "Who approved the Q3 marketing budget, what is the value, and what are the conditioning rules?" },
    { label: "Check Tokyo Streetwear trends", query: "What are the core creative takeaways, percentages, and tags from the Tokyo apparel lookbook?" },
    { label: "Find Sarah agency terms", query: "What are the specific weekly deliverables and monthly base fees outlined for Sarah liaison agency?" },
    { label: "Compile active action-items", query: "Review all threaded comments in the index. What are the unresolved tasks, owners, and due dates?" }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  const handleSubmitMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: AISession = {
      id: `chat-u-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          // map history structure for Express endpoint
          history: messages
            .filter((m) => m.id !== "m-welcome")
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await response.json();
      
      const assistantMsg: AISession = {
        id: `chat-as-${Date.now()}`,
        role: "model",
        text: data.text || "I was unable to synthesize a semantic response. Please double check backend connections.",
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      if (onRefreshIndex) onRefreshIndex(); // refresh any data updates
    } catch (error) {
      console.error("Failed to fetch AI chat response:", error);
      const errMsg: AISession = {
        id: `chat-err-${Date.now()}`,
        role: "model",
        text: "🚨 **Connection error**: Express server assistant endpoint offline. Please verify that the npm server is launched and listening on port 3000.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmitMessage(inputMessage);
  };

  return (
    <>
      {/* Floating launcher trigger */}
      {!isOpen && (
        <button
          type="button"
          id="btn-trigger-ai-bubble"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="fixed bottom-6 right-6 p-4 rounded-full bg-slate-900 border border-slate-750 hover:bg-slate-800 text-white shadow-2xl flex items-center gap-2 cursor-pointer z-50 transition-transform hover:scale-105 active:scale-95 text-xs font-bold uppercase tracking-wider glow-purple"
        >
          <Sparkles className="w-4 h-4 text-purple-400 animate-spin" /> Grounded Assistant
        </button>
      )}

      {/* Main chat modal */}
      {isOpen && (
        <div
          id="ai-assistant-modal"
          className={`fixed right-6 bottom-6 w-[360px] md:w-[420px] rounded-2xl shadow-2xl border flex flex-col transition-all z-50 overflow-hidden ${
            isMinimized ? "h-[54px]" : "h-[580px]"
          } bg-slate-950 border-slate-800`}
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-slate-900 border-b border-slate-800 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <div>
                <h4 className="text-xs font-display font-semibold text-white tracking-wide uppercase">KNOWDEX Semantic Partner</h4>
                <p className="text-[9px] text-slate-400 tracking-wider uppercase font-mono">Grounded On-demand Synthesis</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-slate-400 hover:text-white"
                title={isMinimized ? "Maximize Assistant" : "Minimize Assistant"}
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white"
                title="Deactivate Assistant"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages timeline body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950" id="ai-chat-messages-container">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col max-w-[85%] leading-normal ${
                      m.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <span className="text-[8px] font-mono text-slate-500 mb-0.5">
                      {m.role === "user" ? "USER" : "KNOWDEX AI"} • {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <div
                      className={`p-3 rounded-2xl text-xs space-y-2 whitespace-pre-wrap ${
                        m.role === "user"
                          ? "bg-indigo-600 text-white rounded-tr-none"
                          : "bg-slate-900 text-slate-200 rounded-tl-none border border-slate-800"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex flex-col mr-auto items-start max-w-[80%]">
                    <span className="text-[8px] font-mono text-slate-500 mb-0.5">KNOWDEX AI</span>
                    <div className="p-3 rounded-2xl rounded-tl-none bg-slate-900 border border-slate-800 text-xs text-indigo-400 italic flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Reasoning and extracting relations from index...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick suggestions block on top of input */}
              <div className="p-3 bg-slate-900 border-t border-slate-850 space-y-2 shrink-0">
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  Quick ground insights:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-[82px] overflow-y-auto pr-1">
                  {quickPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      id={`qp-btn-${idx}`}
                      onClick={() => handleSubmitMessage(p.query)}
                      className="text-[10px] bg-slate-950 hover:bg-slate-800 border border-slate-800 px-2 py-1 rounded-full text-slate-300 text-left cursor-pointer truncate max-w-full"
                    >
                      ✨ {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input formulation area */}
              <form onSubmit={handleFormSubmit} className="p-3 bg-slate-950 border-t border-slate-850 flex gap-2 shrink-0">
                <input
                  type="text"
                  required
                  id="assistant-prompt-input"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask about budgets, Tokyo clothing variables, metrics..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  id="btn-send-assistant"
                  className="p-3 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
