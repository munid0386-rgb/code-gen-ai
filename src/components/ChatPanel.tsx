import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Terminal, 
  Cpu, 
  Zap, 
  HelpCircle,
  Code2,
  Bug
} from "lucide-react";
import { ChatMessage, AiMode } from "../types";

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  aiLoading: boolean;
  onQuickPrompt: (prompt: string) => void;
  aiMode: AiMode;
  onAiModeChange: (mode: AiMode) => void;
  autoDebugEnabled: boolean;
  onAutoDebugChange: (enabled: boolean) => void;
}

export default function ChatPanel({
  messages,
  onSendMessage,
  aiLoading,
  onQuickPrompt,
  aiMode,
  onAiModeChange,
  autoDebugEnabled,
  onAutoDebugChange,
}: ChatPanelProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, aiLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || aiLoading) return;
    onSendMessage(inputText);
    setInputText("");
  };

  const quickActions = [
    { label: "Explain Code", prompt: "Can you analyze this code file and explain how it is structured and its logic step-by-step?", icon: HelpCircle, color: "text-indigo-400 border-indigo-500/20 hover:bg-indigo-950/20" },
    { label: "Find Bugs", prompt: "Let's perform a dry run code-review. Find any logic errors, syntax bugs, or styling issues, and suggest precise fixes.", icon: Bug, color: "text-red-400 border-red-500/20 hover:bg-red-950/20" },
    { label: "Optimize Speed", prompt: "Explain the current time and space complexity (Big O) and refactor the code to improve speed and code quality.", icon: Zap, color: "text-emerald-400 border-emerald-500/20 hover:bg-emerald-950/20" },
    { label: "Write Test Cases", prompt: "Generate a set of comprehensive automated unit testing cases or a runner script for this file.", icon: Code2, color: "text-amber-400 border-amber-500/20 hover:bg-amber-950/20" },
  ];

  return (
    <div className="w-full bg-[#050505] flex flex-col h-full" id="ai-panel">
      {/* Panel Title */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#050505] select-none shrink-0 h-11 bg-black/30">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#00FF9C] animate-pulse" />
          <h2 className="text-[10px] font-black text-white tracking-widest uppercase font-display">Neural Agent Chat</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#00FF9C] animate-ping"></span>
          <span className="text-[9px] text-[#00FF9C] font-mono tracking-widest uppercase font-black">SYN_COGNITIVE</span>
        </div>
      </div>

      {/* AI Mode Selector and Auto Debug switcher */}
      <div className="px-4 py-2.5 bg-black/40 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0 select-none font-sans">
        {/* Mode Select */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-wider">Persona:</span>
          <select
            value={aiMode}
            onChange={(e) => onAiModeChange(e.target.value as AiMode)}
            className="bg-[#0a0a0a] border border-white/15 text-slate-200 text-[10px] font-mono px-2 py-1.5 focus:outline-none focus:border-[#00FF9C] uppercase font-black tracking-tight rounded-none cursor-pointer"
          >
            <option value="COGNITIVE_ENGINEER">🤖 SOFTWARE_ENGINEER</option>
            <option value="CODING_TEACHER">🧑‍🏫 CODING_TEACHER_MODE</option>
            <option value="SECURITY_AUDITOR">🛡️ SECURITY_AUDITOR</option>
            <option value="AUTO_DEBUGGER">🔧 AUTO_DEBUGGER_MODE</option>
          </select>
        </div>

        {/* Auto Debug Switcher */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onAutoDebugChange(!autoDebugEnabled)}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-mono uppercase tracking-wider border rounded-none transition-all cursor-pointer ${
              autoDebugEnabled
                ? "bg-[#00FF9C]/5 border-[#00FF9C]/40 text-[#00FF9C]"
                : "bg-black/40 border-white/10 text-slate-500 hover:border-white/20"
            }`}
          >
            <Bug className={`w-3.5 h-3.5 ${autoDebugEnabled ? "animate-pulse" : ""}`} />
            <span>Auto_Debug: {autoDebugEnabled ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 h-full bg-[#050505]">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div className="bg-[#00FF9C] p-3 rounded-none mb-4 shadow-[0_0_15px_rgba(0,255,156,0.3)]">
              <Bot className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-white font-black text-xs mb-1 uppercase tracking-widest font-display">SYNAPSE COGNITION ACTIVE</h3>
            <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed font-sans mb-3">
              Your server-powered pair programming partner. Ask questions, optimize code, debug templates, or start with a quick task below.
            </p>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 gap-2 w-full mt-4">
              {quickActions.map((act, i) => {
                const Icon = act.icon;
                return (
                  <button
                    key={i}
                    onClick={() => onQuickPrompt(act.prompt)}
                    className="border border-white/10 p-3 rounded-none text-left hover:border-[#00FF9C] hover:bg-white/5 transition-all flex flex-col gap-1.5 group cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#00FF9C] shrink-0 transition-transform group-hover:scale-110" />
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">{act.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => {
              const isAi = msg.role === "assistant";
              return (
                <div key={msg.id} className={`flex gap-3 ${isAi ? "justify-start" : "justify-end"}`}>
                  {/* Avatar */}
                  {isAi && (
                    <div className="w-7 h-7 rounded-none bg-[#00FF9C] flex items-center justify-center text-black shrink-0 mt-0.5 shadow-md">
                      <Bot className="w-4 h-4 text-black stroke-[2.5]" />
                    </div>
                  )}

                  {/* Bubble */}
                  <div className={`max-w-[85%] rounded-none px-4 py-3 text-xs leading-relaxed shadow-lg border ${
                    isAi 
                      ? "bg-white/5 text-slate-200 border-white/10" 
                      : "bg-white text-black border-white"
                  }`}>
                    {isAi ? (
                      <div className="markdown-body space-y-2 text-slate-300">
                        <ReactMarkdown
                          components={{
                            code({ node, className, children, ...props }) {
                              const match = /language-(\w+)/.exec(className || "");
                              return match ? (
                                <pre className="bg-black border border-white/10 p-3 rounded-none my-2 overflow-x-auto text-[#00FF9C] font-mono text-[10px] leading-relaxed select-all">
                                  <code className="whitespace-pre font-mono" {...props}>
                                    {children}
                                  </code>
                                </pre>
                              ) : (
                                <code className="bg-black text-[#00FF9C] border border-white/10 px-1 py-0.5 rounded-none font-mono text-[11px]" {...props}>
                                  {children}
                                </code>
                              );
                            }
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap font-sans font-medium">{msg.content}</div>
                    )}
                  </div>

                  {!isAi && (
                    <div className="w-7 h-7 rounded-none bg-white flex items-center justify-center text-black shrink-0 mt-0.5 border border-white shadow-md font-bold text-xs font-mono">
                      USR
                    </div>
                  )}
                </div>
              );
            })}

            {/* AI Generating Loader */}
            {aiLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-7 h-7 rounded-none bg-[#00FF9C] flex items-center justify-center text-black shrink-0 shadow-md">
                  <Bot className="w-4 h-4 animate-bounce" />
                </div>
                <div className="bg-white/5 text-[#00FF9C] border border-white/10 rounded-none px-4 py-2.5 flex items-center gap-2 text-xs shadow-lg font-mono text-[10px] uppercase tracking-wider">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-[#00FF9C] rounded-none animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-[#00FF9C] rounded-none animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-[#00FF9C] rounded-none animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </span>
                  <span>Neural net computing response...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Chat input form */}
      <div className="p-3 border-t border-white/10 bg-[#050505] shrink-0">
        <form onSubmit={handleSubmit} className="bg-white text-black p-1 flex items-center rounded-none shadow-xl">
          <div className="px-3 py-2 font-black text-[9px] uppercase bg-black text-white mr-3 tracking-widest shrink-0 select-none">
            Query
          </div>
          <input
            type="text"
            placeholder="Type a coding question or chat with AI..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={aiLoading}
            className="flex-1 bg-transparent border-none outline-none font-medium italic placeholder:text-black/30 text-xs text-black"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || aiLoading}
            className="px-4 py-2 bg-[#00FF9C] text-black font-black uppercase text-[10px] tracking-widest hover:bg-[#00e089] rounded-none disabled:opacity-40 transition-colors cursor-pointer shrink-0"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
