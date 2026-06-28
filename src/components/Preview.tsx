import { useState, useRef, useEffect } from "react";
import { 
  Play, 
  Terminal, 
  Globe, 
  RotateCw, 
  AlertTriangle, 
  XCircle, 
  Trash2,
  Info
} from "lucide-react";
import { Playground, ConsoleLog } from "../types";

interface PreviewProps {
  playground: Playground | null;
  compiledHtml: string | null;
  consoleLogs: ConsoleLog[];
  onClearLogs: () => void;
  onRefresh: () => void;
}

export default function Preview({
  playground,
  compiledHtml,
  consoleLogs,
  onClearLogs,
  onRefresh,
}: PreviewProps) {
  const [activeTab, setActiveTab] = useState<"preview" | "console">("preview");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Set the iframe content whenever compiledHtml changes
  useEffect(() => {
    if (iframeRef.current && compiledHtml) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(compiledHtml);
        doc.close();
      }
    }
  }, [compiledHtml, activeTab]);

  return (
    <div className="w-full bg-[#050505] flex flex-col h-full" id="preview-panel">
      {/* Panel Headers */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#050505] px-2 h-11 select-none">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab("preview")}
            className={`px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              activeTab === "preview"
                ? "bg-white/10 text-white border-b border-[#00FF9C]"
                : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
            }`}
          >
            <Globe className="w-3 h-3 text-[#00FF9C]" />
            <span>Interactive UI</span>
          </button>
          
          <button
            onClick={() => setActiveTab("console")}
            className={`px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors relative ${
              activeTab === "console"
                ? "bg-white/10 text-white border-b border-[#00FF9C]"
                : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
            }`}
          >
            <Terminal className="w-3 h-3 text-[#00FF9C]" />
            <span>Console</span>
            {consoleLogs.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#00FF9C] text-black text-[9px] w-4.5 h-4.5 rounded-none flex items-center justify-center font-black">
                {consoleLogs.length}
              </span>
            )}
          </button>
        </div>

        {/* Action button bar */}
        <div className="flex items-center gap-1 pr-1">
          {activeTab === "console" && consoleLogs.length > 0 && (
            <button
              onClick={onClearLogs}
              title="Clear logs"
              className="text-slate-500 hover:text-[#00FF9C] p-1.5 rounded-none hover:bg-white/5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onRefresh}
            title="Reload Sandbox"
            className="text-slate-500 hover:text-[#00FF9C] p-1.5 rounded-none hover:bg-white/5 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Panel Frame */}
      <div className="flex-1 overflow-hidden relative flex flex-col bg-[#050505]">
        {activeTab === "preview" ? (
          <div className="flex-1 flex flex-col p-4 bg-black/40">
            {/* Mock Web Browser Shell */}
            <div className="flex-1 flex flex-col border border-white/10 rounded-none overflow-hidden shadow-2xl bg-[#050505]">
              {/* Browser Header address bar */}
              <div className="bg-black/80 border-b border-white/10 px-4 py-2.5 flex items-center gap-3">
                {/* Traffic Light indicators */}
                <div className="flex gap-1.5 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/20"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/20"></div>
                </div>

                {/* Mock address bar */}
                <div className="flex-1 bg-black border border-white/10 rounded-none px-3 py-1 flex items-center justify-between text-[11px] font-mono text-slate-400 select-none overflow-hidden">
                  <span className="flex items-center gap-1.5 truncate">
                    <span className="text-[#00FF9C]">https://</span>
                    <span className="truncate text-slate-300 font-bold">{(playground?.name || "sandbox").toLowerCase().replace(/\s+/g, "-")}.synth</span>
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[9px] bg-[#00FF9C]/10 border border-[#00FF9C]/20 text-[#00FF9C] px-1.5 py-0.5 rounded-none leading-none uppercase tracking-widest font-black shadow-[0_0_8px_rgba(0,255,156,0.15)]">
                    ● active
                  </span>
                </div>
              </div>

              {/* Real Iframe */}
              <div className="flex-1 bg-white relative">
                {compiledHtml ? (
                  <iframe
                    ref={iframeRef}
                    title="Code Sandbox Sandbox"
                    sandbox="allow-scripts allow-modals allow-same-origin"
                    className="w-full h-full border-none"
                  />
                ) : (
                  <div className="absolute inset-0 bg-[#050505] flex flex-col items-center justify-center text-slate-500 text-xs font-mono select-none">
                    <Play className="w-10 h-10 text-[#00FF9C]/20 mb-3 animate-pulse" />
                    <span className="tracking-widest uppercase text-[10px]">INITIALIZE PREVIEW SANDBOX_</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Console Terminal View */
          <div className="flex-1 flex flex-col font-mono text-xs p-4 bg-[#020202] text-slate-200 overflow-y-auto h-full selection:bg-[#00FF9C] selection:text-black">
            {consoleLogs.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-600 select-none">
                <Terminal className="w-8 h-8 text-slate-700 mb-2 animate-pulse" />
                <span className="tracking-widest uppercase text-[10px]">CONSOLE LOGS EMPTY_</span>
              </div>
            ) : (
              <div className="space-y-2">
                {consoleLogs.map((log, index) => {
                  let styleClass = "text-slate-300";
                  let bgClass = "";

                  if (log.type === "error") {
                    styleClass = "text-red-400 font-bold";
                    bgClass = "bg-red-950/20 border-l-2 border-red-500";
                  } else if (log.type === "warn") {
                    styleClass = "text-amber-400 font-bold";
                    bgClass = "bg-amber-950/20 border-l-2 border-amber-500";
                  } else if (log.type === "system") {
                    styleClass = "text-[#00FF9C]";
                    bgClass = "bg-[#00FF9C]/5 border-l-2 border-[#00FF9C]";
                  } else if (log.type === "info") {
                    styleClass = "text-sky-400";
                  }

                  return (
                    <div 
                      key={index} 
                      className={`py-1.5 px-3 rounded-none font-mono flex items-start gap-2.5 leading-relaxed border border-white/5 ${bgClass}`}
                    >
                      <span className="text-slate-600 shrink-0 text-[10px] select-none mt-0.5 font-bold">
                        {log.timestamp}
                      </span>
                      <div className="flex-1 overflow-x-auto whitespace-pre-wrap break-all">
                        <span className={styleClass}>{log.message}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
