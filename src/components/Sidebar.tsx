import { useState } from "react";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  FileCode, 
  FolderPlus, 
  Layers, 
  Sparkles,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Cpu,
  Search,
  X,
  Code2,
  Loader2
} from "lucide-react";
import { Playground, PlaygroundFile, LanguageType } from "../types";

interface SidebarProps {
  playgrounds: Playground[];
  activePlayground: Playground | null;
  onSelectPlayground: (id: string) => void;
  onNewPlayground: (name: string, description?: string) => void;
  onDeletePlayground: (id: string) => void;
  onAddFile: (name: string, language: LanguageType) => void;
  onDeleteFile: (fileId: string) => void;
  onSelectFile: (fileId: string) => void;
  onResetTemplates: () => void;
  templates: Playground[];
  onGenerateCode: (language: string, topic: string, target: "new" | "active") => Promise<void>;
  aiLoading: boolean;
}

export default function Sidebar({
  playgrounds,
  activePlayground,
  onSelectPlayground,
  onNewPlayground,
  onDeletePlayground,
  onAddFile,
  onDeleteFile,
  onSelectFile,
  onResetTemplates,
  templates,
  onGenerateCode,
  aiLoading,
}: SidebarProps) {
  const [showNewProjModal, setShowNewProjModal] = useState(false);
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [showCodeGeneratorModal, setShowCodeGeneratorModal] = useState(false);
  
  const [newProjName, setNewProjName] = useState("");
  const [newFileName, setNewFileName] = useState("");
  const [newFileLang, setNewFileLang] = useState<LanguageType>("javascript");
  
  const [genLanguage, setGenLanguage] = useState("python");
  const [genTopic, setGenTopic] = useState("");
  const [genTarget, setGenTarget] = useState<"new" | "active">("new");
  const [sectionOpen, setSectionOpen] = useState({
    files: true,
    playgrounds: true,
    templates: true
  });
  const [fileSearch, setFileSearch] = useState("");
  const [activePlaygroundId, setActivePlaygroundId] = useState(activePlayground?.id);

  if (activePlayground?.id !== activePlaygroundId) {
    setActivePlaygroundId(activePlayground?.id);
    setFileSearch("");
  }

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    onNewPlayground(newProjName, "Custom user playground project");
    setNewProjName("");
    setShowNewProjModal(false);
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    
    // Auto detect language by extension if applicable
    let lang = newFileLang;
    const ext = newFileName.split(".").pop();
    if (ext === "html") lang = "html";
    else if (ext === "css") lang = "css";
    else if (ext === "js") lang = "javascript";
    else if (ext === "ts") lang = "typescript";
    else if (ext === "py") lang = "python";

    onAddFile(newFileName, lang);
    setNewFileName("");
    setShowNewFileModal(false);
  };

  const toggleSection = (sec: "files" | "playgrounds" | "templates") => {
    setSectionOpen(prev => ({ ...prev, [sec]: !prev[sec] }));
  };

  const handleGenerateCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genTopic.trim()) return;
    await onGenerateCode(genLanguage, genTopic, genTarget);
    setShowCodeGeneratorModal(false);
  };

  return (
    <aside className="w-64 bg-[#050505] border-r border-white/10 flex flex-col text-slate-300 select-none h-full" id="sidebar">
      {/* Brand Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#00FF9C] text-black p-1.5 rounded-none shadow-[0_0_12px_rgba(0,255,156,0.4)]">
            <Cpu className="w-4 h-4 text-black stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-black text-sm tracking-tighter text-white font-display uppercase">FORGE_AI</h1>
            <p className="text-[9px] text-[#00FF9C] font-mono tracking-widest uppercase">SYNAPTIC_NET</p>
          </div>
        </div>
        <button 
          onClick={onResetTemplates} 
          title="Restore templates"
          className="text-slate-500 hover:text-[#00FF9C] transition-all p-1 hover:bg-white/5 rounded-none"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-5 font-sans">
        {/* AI CODE GENERATOR PANEL */}
        <div className="bg-[#0c0c0c] border border-white/5 p-3 rounded-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#00FF9C]/2 opacity-[0.02] blur-xl pointer-events-none"></div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-[#00FF9C]">
              <Sparkles className="w-3.5 h-3.5" />
              AI Code Generator
            </span>
            <span className="text-[7px] bg-[#00FF9C]/10 border border-[#00FF9C]/20 text-[#00FF9C] px-1.5 py-0.5 uppercase font-black font-mono">
              Active
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mb-2.5 leading-normal">
            Generate fully structured, robust code files dynamically in any modern language.
          </p>
          <button
            onClick={() => setShowCodeGeneratorModal(true)}
            className="w-full bg-white/5 hover:bg-[#00FF9C] hover:text-black border border-white/10 hover:border-[#00FF9C] text-xs font-mono text-slate-300 py-1.5 transition-all duration-300 flex items-center justify-center gap-1.5 uppercase font-black cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            Launch Generator
          </button>
        </div>
        {/* Active Playground File Explorer */}
        {activePlayground && (
          <div className="space-y-1">
            <div className="w-full flex items-center justify-between py-1 px-1 select-none">
              <button 
                onClick={() => toggleSection("files")}
                className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-white uppercase tracking-[0.2em] text-left focus:outline-none"
              >
                {sectionOpen.files ? <ChevronDown className="w-3 h-3 text-[#00FF9C]" /> : <ChevronRight className="w-3 h-3" />}
                Project Files ({activePlayground.files.length})
              </button>
              <button
                onClick={() => setShowNewFileModal(true)}
                className="text-slate-400 hover:text-[#00FF9C] transition-colors p-1"
                title="Add File"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {sectionOpen.files && (
              <div className="pl-1 pt-1 space-y-1">
                {/* Search Input */}
                <div className="relative flex items-center mb-2 px-1">
                  <div className="absolute left-3 text-slate-500">
                    <Search className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={fileSearch}
                    onChange={(e) => setFileSearch(e.target.value)}
                    placeholder="Search files..."
                    className="w-full bg-black/60 border border-white/10 hover:border-white/20 focus:border-[#00FF9C] focus:outline-none pl-8 pr-7 py-1 text-[11px] font-mono text-slate-200 placeholder:text-slate-600 transition-all rounded-none"
                  />
                  {fileSearch && (
                    <button
                      onClick={() => setFileSearch("")}
                      className="absolute right-3 text-slate-500 hover:text-red-400 transition-colors p-0.5"
                      title="Clear search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {(() => {
                  const filteredFiles = activePlayground.files.filter(file => 
                    file.name.toLowerCase().includes(fileSearch.toLowerCase())
                  );

                  if (filteredFiles.length === 0) {
                    return (
                      <div className="text-[10px] text-slate-600 font-mono italic px-2 py-2 select-none">
                        No files matching &quot;{fileSearch}&quot;
                      </div>
                    );
                  }

                  return filteredFiles.map((file) => {
                    const isActive = file.id === activePlayground.activeFileId;
                    return (
                      <div
                        key={file.id}
                        onClick={() => onSelectFile(file.id)}
                        className={`flex items-center justify-between group px-2 py-1.5 rounded-none cursor-pointer text-xs font-mono transition-all ${
                          isActive
                            ? "bg-white/5 text-[#00FF9C] border-l-2 border-[#00FF9C]"
                            : "hover:bg-white/5 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 overflow-hidden">
                          <span className={`text-[10px] opacity-50 ${isActive ? 'text-[#00FF9C]' : 'text-slate-600'}`}>├─</span>
                          <span className="truncate">{file.name}</span>
                        </span>
                        {activePlayground.files.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteFile(file.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity p-0.5"
                            title="Delete file"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        )}

        {/* My Playgrounds / Projects */}
        <div className="space-y-1">
          <div className="w-full flex items-center justify-between py-1 px-1 select-none">
            <button 
              onClick={() => toggleSection("playgrounds")}
              className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-white uppercase tracking-[0.2em] text-left focus:outline-none"
            >
              {sectionOpen.playgrounds ? <ChevronDown className="w-3 h-3 text-[#00FF9C]" /> : <ChevronRight className="w-3 h-3" />}
              Custom Playgrounds
            </button>
            <button
              onClick={() => setShowNewProjModal(true)}
              className="text-slate-400 hover:text-[#00FF9C] transition-colors p-1"
              title="Add Playground"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {sectionOpen.playgrounds && (
            <div className="pl-1 pt-1 space-y-1">
              {playgrounds.length === 0 ? (
                <div className="text-[10px] text-slate-600 font-mono italic px-2 py-1">No custom playgrounds.</div>
              ) : (
                playgrounds.map((playground) => {
                  const isActive = activePlayground?.id === playground.id;
                  return (
                    <div
                      key={playground.id}
                      onClick={() => onSelectPlayground(playground.id)}
                      className={`flex items-center justify-between group px-2 py-1.5 rounded-none cursor-pointer text-xs transition-all ${
                        isActive
                          ? "bg-white/5 text-[#00FF9C] border-l-2 border-[#00FF9C] font-bold"
                          : "hover:bg-white/5 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <Layers className={`w-3 h-3 ${isActive ? 'text-[#00FF9C]' : 'text-slate-600'}`} />
                        <span className="truncate">{playground.name}</span>
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeletePlayground(playground.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity p-0.5"
                        title="Delete playground"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Templates list */}
        <div className="space-y-1">
          <button 
            onClick={() => toggleSection("templates")}
            className="w-full flex items-center justify-between text-[10px] font-black text-slate-400 hover:text-white py-1 px-1 uppercase tracking-[0.2em] text-left"
          >
            <span className="flex items-center gap-1.5">
              {sectionOpen.templates ? <ChevronDown className="w-3 h-3 text-[#00FF9C]" /> : <ChevronRight className="w-3 h-3" />}
              Aura Templates
            </span>
          </button>

          {sectionOpen.templates && (
            <div className="pl-1 pt-1 space-y-1">
              {templates.map((tmpl) => {
                const isActive = activePlayground?.id === tmpl.id;
                return (
                  <div
                    key={tmpl.id}
                    onClick={() => onSelectPlayground(tmpl.id)}
                    className={`flex items-start gap-1.5 px-3 py-2.5 rounded-none cursor-pointer text-xs transition-all border ${
                      isActive
                        ? "bg-white/5 text-white border-white/20"
                        : "hover:bg-white/5 text-slate-400 hover:text-slate-200 border-transparent"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#00FF9C] shrink-0 mt-0.5" />
                    <div className="overflow-hidden">
                      <div className="font-bold tracking-tight uppercase text-[11px]">{tmpl.name}</div>
                      <div className="text-[10px] text-slate-500 truncate mt-0.5 leading-normal">
                        {tmpl.description}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer Info / Branch Block */}
      <div className="p-4 bg-black/40 border-t border-white/10">
        <div className="p-3 bg-white/5 border border-white/10 rounded-sm">
          <p className="text-[9px] uppercase font-black tracking-widest text-[#00FF9C]">Active Neural Branch</p>
          <p className="font-mono text-xs text-white mt-1">main/forge-agent</p>
        </div>
      </div>

      {/* Modal: New Project */}
      {showNewProjModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#050505] border border-white/20 rounded-none max-w-sm w-full p-6 shadow-2xl">
            <h2 className="text-xs font-black text-white mb-4 uppercase tracking-[0.2em] flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-[#00FF9C]" />
              INITIALIZE_SANDBOX
            </h2>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Playground Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. STAR_SYSTEM"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00FF9C] font-mono uppercase"
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewProjModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 rounded-none font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-white text-black font-black uppercase tracking-wider hover:bg-[#00FF9C] transition-colors rounded-none"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New File */}
      {showNewFileModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#050505] border border-white/20 rounded-none max-w-sm w-full p-6 shadow-2xl">
            <h2 className="text-xs font-black text-white mb-4 uppercase tracking-[0.2em] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#00FF9C]" />
              ALLOCATE_FILE
            </h2>
            <form onSubmit={handleCreateFile} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">File Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. app.js"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00FF9C] font-mono"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Language Mode</label>
                <select
                  value={newFileLang}
                  onChange={(e) => setNewFileLang(e.target.value as LanguageType)}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00FF9C]"
                >
                  <option value="javascript">JavaScript (Runner/DOM)</option>
                  <option value="html">HTML5 File</option>
                  <option value="css">CSS stylesheet</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewFileModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 rounded-none font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-white text-black font-black uppercase tracking-wider hover:bg-[#00FF9C] transition-colors rounded-none"
                >
                  Add File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: AI Code Generator */}
      {showCodeGeneratorModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#050505] border border-[#00FF9C]/20 rounded-none max-w-md w-full p-6 shadow-[0_0_30px_rgba(0,255,156,0.1)] relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#00FF9C] to-transparent"></div>
            
            <h2 className="text-xs font-black text-white mb-1 uppercase tracking-[0.2em] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00FF9C]" />
              AI_CODE_GENERATOR
            </h2>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-4">SYNAPTIC_FORGE_V3</p>
            
            <form onSubmit={handleGenerateCodeSubmit} className="space-y-4 font-sans">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Programming Language</label>
                <select
                  value={genLanguage}
                  onChange={(e) => setGenLanguage(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00FF9C]"
                >
                  <option value="python">Python (.py)</option>
                  <option value="rust">Rust (.rs)</option>
                  <option value="go">Go (.go)</option>
                  <option value="cpp">C++ (.cpp)</option>
                  <option value="java">Java (.java)</option>
                  <option value="typescript">TypeScript (.ts)</option>
                  <option value="javascript">JavaScript (.js)</option>
                  <option value="html">HTML5/JS Canvas (.html)</option>
                  <option value="css">CSS stylesheet (.css)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Boilerplate Topic / Goal</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Binary Search Tree, Simple REST API Server, WebSocket chat client, A* Pathfinding"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00FF9C] font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Destination target</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGenTarget("new")}
                    className={`px-3 py-2 text-left border text-xs font-mono transition-all rounded-none ${
                      genTarget === "new"
                        ? "border-[#00FF9C] bg-[#00FF9C]/5 text-white"
                        : "border-white/10 bg-black/40 text-slate-400 hover:border-white/20"
                    }`}
                  >
                    <div className="font-bold">CREATE_NEW_PROJ</div>
                    <div className="text-[9px] text-slate-500 font-sans mt-0.5">Separate playground</div>
                  </button>
                  <button
                    type="button"
                    disabled={!activePlayground}
                    onClick={() => setGenTarget("active")}
                    className={`px-3 py-2 text-left border text-xs font-mono transition-all rounded-none ${
                      !activePlayground 
                        ? "opacity-30 cursor-not-allowed border-white/5 bg-black/10 text-slate-600"
                        : genTarget === "active"
                        ? "border-[#00FF9C] bg-[#00FF9C]/5 text-white"
                        : "border-white/10 bg-black/40 text-slate-400 hover:border-white/20"
                    }`}
                  >
                    <div className="font-bold">ADD_TO_CURRENT</div>
                    <div className="text-[9px] text-slate-500 font-sans mt-0.5">Insert file inside active sandbox</div>
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => setShowCodeGeneratorModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 rounded-none font-bold uppercase tracking-wider disabled:opacity-30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={aiLoading || !genTopic.trim()}
                  className="px-4 py-1.5 text-xs bg-white text-black font-black uppercase tracking-wider hover:bg-[#00FF9C] transition-all rounded-none disabled:bg-slate-800 disabled:text-slate-500 flex items-center gap-1.5 cursor-pointer"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Synthesizing...
                    </>
                  ) : (
                    "Forge Code"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
}
