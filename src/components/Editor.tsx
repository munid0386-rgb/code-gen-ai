import { useState, useRef, useEffect } from "react";
import { 
  Play, 
  Sparkles, 
  Code2, 
  Bug, 
  CornerDownLeft, 
  Zap, 
  Check, 
  Copy,
  Terminal,
  Eraser
} from "lucide-react";
import { Playground, PlaygroundFile, LanguageType } from "../types";

interface EditorProps {
  playground: Playground;
  activeFile: PlaygroundFile | null;
  onUpdateCode: (content: string) => void;
  onRunCode: () => void;
  onTriggerAIAction: (action: "explain" | "fix" | "optimize" | "format") => void;
  onInlineEdit: (instruction: string) => Promise<void>;
  aiLoading: boolean;
  onClearConsole: () => void;
}

export default function Editor({
  playground,
  activeFile,
  onUpdateCode,
  onRunCode,
  onTriggerAIAction,
  onInlineEdit,
  aiLoading,
  onClearConsole
}: EditorProps) {
  const [inlinePrompt, setInlinePrompt] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  // Sync scroll of line numbers and textarea
  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Keep code formatting tabs interceptor
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const val = textarea.value;

      // Insert 2 spaces
      const updatedValue = val.substring(0, start) + "  " + val.substring(end);
      onUpdateCode(updatedValue);

      // Reset cursor position
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    }
  };

  const handleCopy = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleInlineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlinePrompt.trim() || aiLoading) return;
    await onInlineEdit(inlinePrompt);
    setInlinePrompt("");
  };

  // Generate line numbers array
  const linesCount = activeFile ? activeFile.content.split("\n").length : 1;
  const lineNumbers = Array.from({ length: Math.max(linesCount, 1) }, (_, i) => i + 1);

  if (!activeFile) {
    return (
      <div className="flex-1 bg-[#050505] flex flex-col items-center justify-center text-slate-500 font-mono text-xs select-none">
        <Code2 className="w-8 h-8 text-[#00FF9C]/40 mb-3 animate-pulse" />
        <span className="tracking-widest uppercase text-[10px]">SELECT OR ALLOCATE FILE_</span>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#050505] flex flex-col relative h-full">
      {/* Tab Banner */}
      <div className="bg-[#050505] h-11 border-b border-white/10 flex items-center justify-between px-4 select-none bg-black/30">
        <div className="flex items-center gap-3">
          <div className="bg-white/5 border border-white/10 text-[9px] text-[#00FF9C] font-mono px-2 py-0.5 rounded-none uppercase tracking-widest font-bold">
            {activeFile.language}
          </div>
          <span className="text-xs text-white font-mono font-bold tracking-tight">{activeFile.name}</span>
        </div>
        
        {/* Actions Button List */}
        <div className="flex items-center gap-2">
          {/* AI Helper actions */}
          <button
            onClick={() => onTriggerAIAction("explain")}
            disabled={aiLoading}
            className="text-slate-400 hover:text-[#00FF9C] hover:bg-white/5 disabled:opacity-50 transition-all px-2.5 py-1 rounded-none text-[10px] flex items-center gap-1 font-mono uppercase tracking-wider font-bold"
            title="Explain code via AI"
          >
            <Sparkles className="w-3 h-3 text-[#00FF9C]" />
            <span>Explain</span>
          </button>
          <button
            onClick={() => onTriggerAIAction("fix")}
            disabled={aiLoading}
            className="text-slate-400 hover:text-red-400 hover:bg-white/5 disabled:opacity-50 transition-all px-2.5 py-1 rounded-none text-[10px] flex items-center gap-1 font-mono uppercase tracking-wider font-bold"
            title="Analyze and fix bugs"
          >
            <Bug className="w-3 h-3" />
            <span>Debug</span>
          </button>
          <button
            onClick={() => onTriggerAIAction("optimize")}
            disabled={aiLoading}
            className="text-slate-400 hover:text-[#00FF9C] hover:bg-white/5 disabled:opacity-50 transition-all px-2.5 py-1 rounded-none text-[10px] flex items-center gap-1 font-mono uppercase tracking-wider font-bold"
            title="Optimize performance"
          >
            <Zap className="w-3 h-3 text-[#00FF9C]" />
            <span>Optimize</span>
          </button>
          
          <div className="h-4 w-px bg-white/10 mx-1"></div>

          <button
            onClick={handleCopy}
            className="text-slate-500 hover:text-white hover:bg-white/5 transition-colors p-1.5 rounded-none"
            title="Copy Code"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-[#00FF9C]" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onClearConsole}
            className="text-slate-500 hover:text-white hover:bg-white/5 transition-colors p-1.5 rounded-none"
            title="Clear Terminal Logs"
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onRunCode}
            className="bg-[#00FF9C] hover:bg-[#00e089] text-black font-black text-[10px] px-3 py-1.5 rounded-none shadow-[0_0_10px_rgba(0,255,156,0.35)] flex items-center gap-1 transition-all uppercase tracking-widest border border-[#00FF9C]"
            title="Run active playground"
          >
            <Play className="fill-current w-2.5 h-2.5" />
            <span>Run code</span>
          </button>
        </div>
      </div>

      {/* Editor Main Text Area */}
      <div className="flex-1 flex overflow-hidden relative font-mono text-sm">
        {/* Line Numbers Column */}
        <div 
          ref={lineNumbersRef}
          className="w-12 bg-[#050505] text-slate-700 select-none text-right pr-3.5 py-4 overflow-hidden border-r border-white/10"
        >
          {lineNumbers.map(num => (
            <div key={num} className="h-6 leading-6 text-xs font-mono">{num}</div>
          ))}
        </div>

        {/* Textarea Code Space */}
        <textarea
          ref={textareaRef}
          value={activeFile.content}
          onChange={(e) => onUpdateCode(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="flex-1 bg-[#0a0a0a] text-slate-200 p-4 font-mono text-xs leading-6 resize-none focus:outline-none overflow-y-auto h-full scroll-smooth whitespace-pre selection:bg-[#00FF9C] selection:text-black"
          placeholder="Write your code here..."
        />

        {/* Loading Overlay */}
        {aiLoading && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-[2px] flex items-center justify-center z-10">
            <div className="bg-[#050505] border border-white/20 px-5 py-4 rounded-none flex items-center gap-4 shadow-2xl">
              <div className="relative flex items-center justify-center">
                <div className="w-5 h-5 rounded-none border border-[#00FF9C] border-t-transparent animate-spin"></div>
                <Sparkles className="w-3 h-3 text-[#00FF9C] absolute animate-pulse" />
              </div>
              <span className="text-xs text-white font-mono uppercase tracking-widest font-black">AI SYNTH_ PROCESSING CHANGES...</span>
            </div>
          </div>
        )}
      </div>

      {/* Inline AI Copilot Prompt Input (Adapted to match white-bar with prefix from prompt styling) */}
      <div className="p-3 bg-[#050505] border-t border-white/10">
        <form onSubmit={handleInlineSubmit} className="bg-white text-black p-1 flex items-center rounded-none shadow-xl">
          <div className="px-4 py-2 font-black text-[10px] uppercase bg-black text-white mr-3 tracking-widest">
            Prompt
          </div>
          <input
            type="text"
            placeholder="Ask Forge AI to generate code, refactor, or edit this file inline..."
            value={inlinePrompt}
            onChange={(e) => setInlinePrompt(e.target.value)}
            disabled={aiLoading}
            className="flex-1 bg-transparent border-none outline-none font-medium italic placeholder:text-black/30 text-xs text-black"
          />
          <button
            type="submit"
            disabled={!inlinePrompt.trim() || aiLoading}
            className="px-5 py-2 bg-[#00FF9C] text-black font-black uppercase text-[10px] tracking-widest hover:bg-[#00e089] rounded-none disabled:opacity-40 transition-colors cursor-pointer"
          >
            Execute
          </button>
        </form>
      </div>
    </div>
  );
}
