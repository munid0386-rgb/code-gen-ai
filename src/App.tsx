import { useState, useEffect, useCallback, useRef } from "react";
import { 
  Play, 
  Terminal, 
  Sparkles, 
  Layers, 
  ChevronLeft, 
  ChevronRight,
  Info,
  ExternalLink,
  Code2,
  BookOpen,
  Download
} from "lucide-react";
import JSZip from "jszip";
import Sidebar from "./components/Sidebar";
import Editor from "./components/Editor";
import Preview from "./components/Preview";
import ChatPanel from "./components/ChatPanel";
import { TEMPLATES } from "./templates";
import { Playground, PlaygroundFile, ConsoleLog, ChatMessage, LanguageType, AiMode } from "./types";
import { buildSandboxHtml, buildPureJsRunner } from "./utils/sandboxBuilder";

const PLAYGROUNDS_STORAGE_KEY = "forge_ai_playgrounds";
const ACTIVE_PLAYGROUND_STORAGE_KEY = "forge_ai_active_playground_id";
const CHATS_STORAGE_KEY = "forge_ai_chats_v1";

export default function App() {
  const [playgrounds, setPlaygrounds] = useState<Playground[]>([]);
  const [activePlaygroundId, setActivePlaygroundId] = useState<string>("");
  const [compiledHtml, setCompiledHtml] = useState<string | null>(null);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLog[]>([]);
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [rightPanelTab, setRightPanelTab] = useState<"preview" | "ai">("preview");
  const [aiMode, setAiMode] = useState<AiMode>("COGNITIVE_ENGINEER");
  const [autoDebugEnabled, setAutoDebugEnabled] = useState(true);
  const hasAutoDebuggedThisRun = useRef(false);
  const autoDebugEnabledRef = useRef(autoDebugEnabled);

  useEffect(() => {
    autoDebugEnabledRef.current = autoDebugEnabled;
  }, [autoDebugEnabled]);

  // 1. Initial State Load
  useEffect(() => {
    // Load Playgrounds
    const savedPlaygrounds = localStorage.getItem(PLAYGROUNDS_STORAGE_KEY);
    let loadedPlaygrounds: Playground[] = [];
    if (savedPlaygrounds) {
      try {
        loadedPlaygrounds = JSON.parse(savedPlaygrounds);
      } catch (e) {
        console.error("Failed to parse saved playgrounds, resetting to templates", e);
      }
    }

    if (loadedPlaygrounds.length === 0) {
      loadedPlaygrounds = [...TEMPLATES];
    }
    setPlaygrounds(loadedPlaygrounds);

    // Load Active ID
    const savedActiveId = localStorage.getItem(ACTIVE_PLAYGROUND_STORAGE_KEY);
    if (savedActiveId && loadedPlaygrounds.some(p => p.id === savedActiveId)) {
      setActivePlaygroundId(savedActiveId);
    } else {
      setActivePlaygroundId(loadedPlaygrounds[0]?.id || "");
    }

    // Load Chats
    const savedChats = localStorage.getItem(CHATS_STORAGE_KEY);
    if (savedChats) {
      try {
        setChats(JSON.parse(savedChats));
      } catch (e) {
        console.error("Failed to parse saved chat logs", e);
      }
    }
  }, []);

  // 2. Persist Playgrounds on Change
  useEffect(() => {
    if (playgrounds.length > 0) {
      localStorage.setItem(PLAYGROUNDS_STORAGE_KEY, JSON.stringify(playgrounds));
    }
  }, [playgrounds]);

  // 3. Persist Chats on Change
  useEffect(() => {
    if (Object.keys(chats).length > 0) {
      localStorage.setItem(CHATS_STORAGE_KEY, JSON.stringify(chats));
    }
  }, [chats]);

  // Find active items
  const activePlayground = playgrounds.find(p => p.id === activePlaygroundId) || null;
  const activeFile = activePlayground?.files.find(f => f.id === activePlayground?.activeFileId) || null;
  const activePlaygroundChat = activePlaygroundId ? (chats[activePlaygroundId] || []) : [];

  // Reset/restore initial templates
  const handleResetTemplates = () => {
    if (window.confirm("Are you sure you want to restore the default templates? This will overwrite existing template projects.")) {
      const restPlaygrounds = playgrounds.filter(p => p.id !== "space-catcher" && p.id !== "glass-card" && p.id !== "js-sort-vis");
      const merged = [...TEMPLATES, ...restPlaygrounds];
      setPlaygrounds(merged);
      setActivePlaygroundId(TEMPLATES[0].id);
      localStorage.setItem(PLAYGROUNDS_STORAGE_KEY, JSON.stringify(merged));
    }
  };

  const triggerAutoDebug = (errorMessage: string) => {
    setTimeout(() => {
      handleSendMessage(`🚨 **Auto Debugging Session Triggered!**
I encountered a runtime crash/error in the console logs:
\`\`\`
${errorMessage}
\`\`\`
Please explain the root cause and provide a corrected block of code.`);
    }, 200);
  };

  // 4. Handle Iframe Sandbox Intercept Messages (console.log redirection)
  useEffect(() => {
    const handleIframeConsole = (e: MessageEvent) => {
      if (e.data && e.data.type === "SANDBOX_CONSOLE") {
        const timeStr = new Date().toLocaleTimeString([], { 
          hour: "2-digit", 
          minute: "2-digit", 
          second: "2-digit",
          hour12: false 
        });

        const newLog: ConsoleLog = {
          type: e.data.logType,
          message: e.data.message,
          timestamp: timeStr
        };

        setConsoleLogs(prev => {
          const next = [...prev, newLog];
          if (e.data.logType === "error" && autoDebugEnabledRef.current && !hasAutoDebuggedThisRun.current) {
            hasAutoDebuggedThisRun.current = true;
            triggerAutoDebug(e.data.message);
          }
          return next;
        });
      }
    };

    window.addEventListener("message", handleIframeConsole);
    return () => window.removeEventListener("message", handleIframeConsole);
  }, []);

  // Compiled file sandbox compiler and runner
  const handleRunCode = useCallback(() => {
    if (!activePlayground) return;

    hasAutoDebuggedThisRun.current = false;

    // Reset console outputs
    setConsoleLogs([
      {
        type: "system",
        message: `Initializing compiler process for "${activePlayground.name}"...`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
      }
    ]);

    let bundled: string;
    
    // Check if we are running a pure Javascript code block or HTML project
    const hasHtml = activePlayground.files.some(f => f.language === "html");
    if (hasHtml) {
      bundled = buildSandboxHtml(activePlayground);
    } else {
      const activeCode = activePlayground.files.find(f => f.id === activePlayground.activeFileId)?.content || "";
      bundled = buildPureJsRunner(activeCode);
    }

    setCompiledHtml(bundled);
    
    // Automatically focus the preview panel
    setRightPanelTab("preview");
  }, [activePlayground]);

  // Run automatically on first playground switch
  useEffect(() => {
    if (activePlayground) {
      setCompiledHtml(null);
      setConsoleLogs([]);
    }
  }, [activePlaygroundId]);

  // 5. Update Current Code File
  const handleUpdateCode = (newCode: string) => {
    if (!activePlayground || !activeFile) return;

    setPlaygrounds(prev => prev.map(p => {
      if (p.id === activePlaygroundId) {
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          files: p.files.map(f => f.id === activeFile.id ? { ...f, content: newCode } : f)
        };
      }
      return p;
    }));
  };

  // 6. Select Playground
  const handleSelectPlayground = (id: string) => {
    setActivePlaygroundId(id);
    localStorage.setItem(ACTIVE_PLAYGROUND_STORAGE_KEY, id);
  };

  // 7. Create New Custom Project
  const handleNewPlayground = (name: string, description = "") => {
    const defaultHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${name}</title>
  <style>
    body {
      background: #0d1117;
      color: #c9d1d9;
      font-family: sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
    }
    h1 {
      color: #58a6ff;
    }
  </style>
</head>
<body>
  <h1>${name} Playground</h1>
  <p>Modify HTML, CSS, or JS in the editor and click Run Code!</p>
  <button id="btn" style="padding: 8px 16px; background: #238636; border: none; color: white; border-radius: 6px; cursor: pointer;">Click Me</button>

  <script src="index.js"></script>
</body>
</html>`;

    const defaultJs = `// index.js
console.log("🚀 Project initialized!");

const button = document.getElementById("btn");
button.addEventListener("click", () => {
  console.log("🎯 Button clicked inside sandbox!");
});
`;

    const newProj: Playground = {
      id: "project_" + Date.now(),
      name,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      activeFileId: "file_html",
      files: [
        { id: "file_html", name: "index.html", content: defaultHtml, language: "html" },
        { id: "file_js", name: "index.js", content: defaultJs, language: "javascript" }
      ]
    };

    setPlaygrounds(prev => [...prev, newProj]);
    setActivePlaygroundId(newProj.id);
    localStorage.setItem(ACTIVE_PLAYGROUND_STORAGE_KEY, newProj.id);
  };

  // 8. Delete Playground Project
  const handleDeletePlayground = (id: string) => {
    if (window.confirm("Are you sure you want to delete this playground project? All files will be permanently removed.")) {
      const remaining = playgrounds.filter(p => p.id !== id);
      setPlaygrounds(remaining);
      
      // Clean up chat
      const updatedChats = { ...chats };
      delete updatedChats[id];
      setChats(updatedChats);

      if (activePlaygroundId === id) {
        const nextId = remaining[0]?.id || "";
        setActivePlaygroundId(nextId);
        localStorage.setItem(ACTIVE_PLAYGROUND_STORAGE_KEY, nextId);
      }
    }
  };

  // 9. Add custom file to playground
  const handleAddFile = (fileName: string, language: LanguageType) => {
    if (!activePlayground) return;

    // Check duplicate
    if (activePlayground.files.some(f => f.name.toLowerCase() === fileName.toLowerCase())) {
      alert("A file with this name already exists in this playground.");
      return;
    }

    const newFile: PlaygroundFile = {
      id: "file_" + Date.now(),
      name: fileName,
      content: language === "html" 
        ? "<!-- New HTML file -->\n" 
        : language === "css"
        ? "/* Custom styles */\n"
        : `// ${fileName}\nconsole.log("${fileName} ready!");\n`,
      language
    };

    setPlaygrounds(prev => prev.map(p => {
      if (p.id === activePlaygroundId) {
        return {
          ...p,
          activeFileId: newFile.id,
          files: [...p.files, newFile]
        };
      }
      return p;
    }));
  };

  // 10. Delete file
  const handleDeleteFile = (fileId: string) => {
    if (!activePlayground) return;
    if (activePlayground.files.length <= 1) {
      alert("A playground project must contain at least one file.");
      return;
    }

    if (window.confirm("Are you sure you want to delete this file?")) {
      setPlaygrounds(prev => prev.map(p => {
        if (p.id === activePlaygroundId) {
          const filtered = p.files.filter(f => f.id !== fileId);
          return {
            ...p,
            activeFileId: p.activeFileId === fileId ? filtered[0].id : p.activeFileId,
            files: filtered
          };
        }
        return p;
      }));
    }
  };

  // 11. Select File
  const handleSelectFile = (fileId: string) => {
    if (!activePlayground) return;
    setPlaygrounds(prev => prev.map(p => {
      if (p.id === activePlaygroundId) {
        return { ...p, activeFileId: fileId };
      }
      return p;
    }));
  };

  // 12. Full-stack AI Chat endpoint connection
  const handleSendMessage = async (text: string) => {
    if (!activePlayground || !activeFile || aiLoading) return;

    // 1. Post User message
    const userMsg: ChatMessage = {
      id: "msg_" + Date.now(),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString()
    };

    const newHistory = [...activePlaygroundChat, userMsg];
    setChats(prev => ({ ...prev, [activePlaygroundId]: newHistory }));
    setAiLoading(true);
    setRightPanelTab("ai");

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newHistory,
          currentCode: activeFile.content,
          language: activeFile.language,
          aiMode: aiMode
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to communicate with Gemini API proxy");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: "msg_" + (Date.now() + 1),
        role: "assistant",
        content: data.text || "I was unable to formulate a response.",
        timestamp: new Date().toLocaleTimeString()
      };

      setChats(prev => ({
        ...prev,
        [activePlaygroundId]: [...newHistory, assistantMsg]
      }));
    } catch (err: any) {
      console.error("AI Chat failure:", err);
      const assistantMsg: ChatMessage = {
        id: "msg_" + (Date.now() + 1),
        role: "assistant",
        content: `⚠️ **AI Integration Error**\n\n${err.message || "An unexpected error occurred during API execution."}\n\nPlease check your server logs.`,
        timestamp: new Date().toLocaleTimeString()
      };
      setChats(prev => ({
        ...prev,
        [activePlaygroundId]: [...newHistory, assistantMsg]
      }));
    } finally {
      setAiLoading(false);
    }
  };

  // Quick Action Chat prompt launcher
  const handleQuickPrompt = (prompt: string) => {
    handleSendMessage(prompt);
  };

  // AI Dynamic multi-language software generator callback
  const handleGenerateCode = async (language: string, topic: string, target: "new" | "active") => {
    setAiLoading(true);
    try {
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, topic })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate boilerplate code.");
      }

      const data = await response.json(); // { fileName, content, description }

      if (target === "active" && activePlayground) {
        const newFile: PlaygroundFile = {
          id: "file_" + Date.now(),
          name: data.fileName,
          content: data.content,
          language: language as any
        };
        setPlaygrounds(prev => prev.map(p => {
          if (p.id === activePlaygroundId) {
            return {
              ...p,
              activeFileId: newFile.id,
              files: [...p.files, newFile]
            };
          }
          return p;
        }));

        const summaryMsg: ChatMessage = {
          id: "msg_" + Date.now(),
          role: "assistant",
          content: `⚡ **AI Code Forged!**\n\nGenerated code file \`${data.fileName}\` successfully inside the active sandbox.\n\n**Description:** ${data.description}\n\nYou can access it now in the project file structure!`,
          timestamp: new Date().toLocaleTimeString()
        };
        setChats(prev => ({
          ...prev,
          [activePlaygroundId]: [...activePlaygroundChat, summaryMsg]
        }));
        setRightPanelTab("ai");
      } else {
        const newProjId = "project_" + Date.now();
        const newProj: Playground = {
          id: newProjId,
          name: `${language.toUpperCase()}: ${topic}`,
          description: data.description,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          activeFileId: "gen_file_id",
          files: [
            {
              id: "gen_file_id",
              name: data.fileName,
              content: data.content,
              language: language as any
            }
          ]
        };
        setPlaygrounds(prev => [...prev, newProj]);
        setActivePlaygroundId(newProjId);
        localStorage.setItem(ACTIVE_PLAYGROUND_STORAGE_KEY, newProjId);

        const introMsg: ChatMessage = {
          id: "msg_" + Date.now(),
          role: "assistant",
          content: `🚀 **New Playground Forged!**\n\n**Language:** ${language.toUpperCase()}\n**Topic:** "${topic}"\n\n**Description:** ${data.description}\n\nYou can run, modify or explain this workspace now!`,
          timestamp: new Date().toLocaleTimeString()
        };
        setChats(prev => ({
          ...prev,
          [newProjId]: [introMsg]
        }));
        setRightPanelTab("ai");
      }
    } catch (err: any) {
      console.error("AI Code Forging failure:", err);
      alert("AI Code Forging failed: " + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  // Download active playground as ZIP
  const handleDownloadProject = async () => {
    if (!activePlayground) return;

    const zip = new JSZip();

    activePlayground.files.forEach((file) => {
      zip.file(file.name, file.content);
    });

    try {
      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = url;

      const safeName = activePlayground.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "project";
      link.download = `${safeName}.zip`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("ZIP creation failed:", err);
      alert("Failed to generate ZIP archive: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  // 13. Inline AI Code Editor Changes (Full-stack API wrapper)
  const handleInlineEdit = async (instruction: string) => {
    if (!activePlayground || !activeFile || aiLoading) return;

    setAiLoading(true);
    try {
      const response = await fetch("/api/gemini/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: activeFile.content,
          language: activeFile.language,
          instruction: instruction
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to edit code file");
      }

      const data = await response.json();

      if (data.newCode) {
        // Update code file inline
        handleUpdateCode(data.newCode);

        // Put an entry into chat history with details
        const aiSummary: ChatMessage = {
          id: "msg_" + Date.now(),
          role: "assistant",
          content: `⚡ **Inline Code Refactored!**\n\n**Prompt:** "${instruction}"\n\n${data.explanation || "Changes successfully implemented."}`,
          timestamp: new Date().toLocaleTimeString()
        };
        setChats(prev => ({
          ...prev,
          [activePlaygroundId]: [...activePlaygroundChat, aiSummary]
        }));
      }
    } catch (err: any) {
      console.error("Inline Edit failure:", err);
      alert("Failed to apply inline code changes: " + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  // 14. Quick Action Code Editor Panel Buttons (Explain, Fix, Optimize, Format)
  const handleTriggerAIAction = async (action: "explain" | "fix" | "optimize" | "format") => {
    if (!activeFile) return;

    let instruction = "";
    if (action === "explain") {
      setRightPanelTab("ai");
      handleSendMessage("Explain the entire active file, highlighting logical patterns, structures, and its algorithms.");
      return;
    } else if (action === "fix") {
      instruction = "Dry-run check the code for syntax or logical errors and fix them. Do not change functionality unless a bug is found.";
    } else if (action === "optimize") {
      instruction = "Optimize efficiency (Big O notation), clean redundant nested loops, and rewrite the file using fast performant structures.";
    } else if (action === "format") {
      instruction = "Clean up formatting, indentations, variables alignment, and add clear explanatory JSDoc developer comment tags.";
    }

    await handleInlineEdit(instruction);
  };

  return (
    <div className="flex h-screen w-screen bg-[#050505] text-slate-100 overflow-hidden font-sans selection:bg-[#00FF9C] selection:text-black">
      {/* 1. Left Sidebar File/Playground Tree */}
      {sidebarOpen && (
        <Sidebar
          playgrounds={playgrounds}
          activePlayground={activePlayground}
          onSelectPlayground={handleSelectPlayground}
          onNewPlayground={handleNewPlayground}
          onDeletePlayground={handleDeletePlayground}
          onAddFile={handleAddFile}
          onDeleteFile={handleDeleteFile}
          onSelectFile={handleSelectFile}
          onResetTemplates={handleResetTemplates}
          templates={TEMPLATES}
          onGenerateCode={handleGenerateCode}
          aiLoading={aiLoading}
        />
      )}

      {/* Sidebar Toggle handle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="bg-[#050505] border-r border-y border-white/10 text-slate-500 hover:text-[#00FF9C] flex items-center justify-center w-5 h-12 self-center rounded-none cursor-pointer transition-colors z-20 shrink-0"
        title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
      >
        {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
      </button>

      {/* 2. Main Workspace Layout */}
      <main className="flex-1 flex overflow-hidden min-w-0">
        <div className="flex-1 flex flex-col min-w-0 h-full border-r border-white/10">
          {/* Editor Header Banner */}
          <div className="h-11 border-b border-white/10 bg-[#050505]/90 flex items-center justify-between px-4 shrink-0 select-none bg-black/40">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#00FF9C]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-200 font-display">
                Workspace: {activePlayground ? activePlayground.name : "Unselected"}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-[#00FF9C] font-mono uppercase tracking-widest font-black bg-[#00FF9C]/5 px-2 py-0.5 border border-[#00FF9C]/20">
                {activePlayground ? `FILES: ${activePlayground.files.length}` : "NO_FILES"}
              </span>
              {activePlayground && (
                <button
                  onClick={handleDownloadProject}
                  className="flex items-center gap-1.5 text-[9px] text-slate-300 hover:text-black hover:bg-[#00FF9C] font-mono uppercase tracking-widest font-black px-2.5 py-1 border border-white/10 hover:border-[#00FF9C] transition-all cursor-pointer rounded-none bg-white/5"
                  title="Download all sandbox files as a ZIP archive"
                  id="download-project-btn"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Project</span>
                </button>
              )}
            </div>
          </div>

          {/* Real Code Editor with inline prompt */}
          <Editor
            playground={activePlayground!}
            activeFile={activeFile}
            onUpdateCode={handleUpdateCode}
            onRunCode={handleRunCode}
            onTriggerAIAction={handleTriggerAIAction}
            onInlineEdit={handleInlineEdit}
            aiLoading={aiLoading}
            onClearConsole={() => setConsoleLogs([])}
          />
        </div>

        {/* 3. Right Multi-Tab Utility Panel (Split screen: Preview / AI Assistance) */}
        <div className="w-[45%] bg-[#050505] border-l border-white/10 flex flex-col h-full shrink-0 min-w-[320px]">
          {/* Dual Toggle Right Panel Tabs */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#050505] px-4 h-11 shrink-0 select-none bg-black/30">
            <div className="flex gap-1.5 h-full items-end">
              <button
                onClick={() => setRightPanelTab("preview")}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer font-mono h-9 ${
                  rightPanelTab === "preview"
                    ? "border-[#00FF9C] text-white"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                Output Sandbox
              </button>
              <button
                onClick={() => setRightPanelTab("ai")}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer font-mono h-9 ${
                  rightPanelTab === "ai"
                    ? "border-[#00FF9C] text-white"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                AI Assistant
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-none bg-[#00FF9C] animate-pulse"></div>
              <span className="text-[9px] font-mono text-[#00FF9C] uppercase tracking-widest font-black">Dual Sandbox Mode</span>
            </div>
          </div>

          {/* Render Active Utility tab */}
          <div className="flex-1 overflow-hidden min-h-0 bg-[#050505]">
            {rightPanelTab === "preview" ? (
              <Preview
                playground={activePlayground}
                compiledHtml={compiledHtml}
                consoleLogs={consoleLogs}
                onClearLogs={() => setConsoleLogs([])}
                onRefresh={handleRunCode}
              />
            ) : (
              <ChatPanel
                messages={activePlaygroundChat}
                onSendMessage={handleSendMessage}
                aiLoading={aiLoading}
                onQuickPrompt={handleQuickPrompt}
                aiMode={aiMode}
                onAiModeChange={setAiMode}
                autoDebugEnabled={autoDebugEnabled}
                onAutoDebugChange={setAutoDebugEnabled}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
