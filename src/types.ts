export type LanguageType = "html" | "css" | "javascript" | "typescript" | "python";

export type AiMode = "COGNITIVE_ENGINEER" | "CODING_TEACHER" | "SECURITY_AUDITOR" | "AUTO_DEBUGGER";

export interface PlaygroundFile {
  id: string;
  name: string;
  content: string;
  language: LanguageType;
}

export interface Playground {
  id: string;
  name: string;
  description: string;
  files: PlaygroundFile[];
  activeFileId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConsoleLog {
  type: "log" | "error" | "warn" | "info" | "system";
  message: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
