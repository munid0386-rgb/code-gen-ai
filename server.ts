import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json());

// API: Inline edit code using prompt
app.post("/api/gemini/edit", async (req, res) => {
  try {
    const { code, language, instruction } = req.body;

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in environment secrets.",
      });
    }

    const systemInstruction = `You are an elite senior AI software engineer. 
Your task is to edit, refactor, or generate code based on the user's specific instruction.
You will receive the original code, the language, and the instruction.
You must return a JSON response containing two fields:
1. "newCode": the entire updated code (with instructions applied). Do not truncate code, return the full complete file.
2. "explanation": a concise description of the changes you made and why, written in clean markdown.

Ensure your code is perfectly syntax-validated, uses modern best practices, and is ready for execution.
If the instruction is to create something completely new, write the entire template file.`;

    const userPrompt = `Language: ${language}
Original Code:
\`\`\`${language}
${code}
\`\`\`

User Instruction: ${instruction}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            newCode: {
              type: Type.STRING,
              description: "The complete revised code file with changes implemented.",
            },
            explanation: {
              type: Type.STRING,
              description: "Markdown explanation of changes made.",
            },
          },
          required: ["newCode", "explanation"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response content received from Gemini.");
    }

    const result = JSON.parse(resultText.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Edit Error:", error);
    res.status(500).json({ error: error?.message || "Internal Server Error" });
  }
});

// API: Dynamic multi-language code generator
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { language, topic } = req.body;

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in environment secrets.",
      });
    }

    const systemInstruction = `You are a world-class multi-language software generator.
Your objective is to generate perfect, highly structured boilerplate or complete software code in the requested programming language and for the specified topic.
Ensure the code is modern, correct, has proper imports, variable names, and clear explanatory comments.
You must return a JSON response matching the requested schema.`;

    const userPrompt = `Generate a fully functional code file for:
Language: ${language}
Topic/Goal: ${topic}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fileName: {
              type: Type.STRING,
              description: "A standard clean filename for the code, e.g. 'main.rs', 'server.go', 'bubble_sort.py', 'Solution.java'",
            },
            content: {
              type: Type.STRING,
              description: "The complete implementation of the code file. Write high-quality, compile-ready code without truncation.",
            },
            description: {
              type: Type.STRING,
              description: "A brief 1-2 sentence description of what the code does.",
            },
          },
          required: ["fileName", "content", "description"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No content received from Gemini code generator.");
    }

    const result = JSON.parse(resultText.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Generate Error:", error);
    res.status(500).json({ error: error?.message || "Internal Server Error" });
  }
});

// API: AI Chat assistant
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, currentCode, language, aiMode } = req.body;

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in environment secrets.",
      });
    }

    // Format the conversation history
    const contents: any[] = [];
    
    // Select persona instruction based on AI mode
    let modeInstruction = "";
    if (aiMode === "CODING_TEACHER") {
      modeInstruction = `You are an encouraging, highly pedagogical, and elite coding teacher. Your goal is to guide the student to understanding.
DO NOT provide the complete code solution immediately! Instead:
1. Explain the high-level concept behind the problem step-by-step.
2. Give helpful, small hints or partial code snippets.
3. Ask a reinforcing question or provide a short 1-question mini-quiz to test their comprehension.
Keep the user engaged in writing and learning code. Use simple, friendly, and structured educational language.`;
    } else if (aiMode === "SECURITY_AUDITOR") {
      modeInstruction = `You are a world-class cyber security auditor. Your primary duty is to analyze code for potential vulnerabilities (XSS, Injection, buffer overflows, insecure packages, storage leaks, logic bypasses).
Always structure your response with:
- 🛡️ Threat Vector analysis
- ⚠️ Severity Level (Low, Medium, High, Critical)
- 🔒 Defensive Remediation steps
Be precise, paranoid, and highly detailed about secure programming patterns.`;
    } else if (aiMode === "AUTO_DEBUGGER") {
      modeInstruction = `You are a specialized systems debugging agent. Your expertise is in stack trace, console logs, and runtime diagnostics.
When an error, exception, or buggy code is presented:
1. Explain the exact source line and what runtime behavior caused the crash or bug.
2. Provide a clean, direct, copyable corrected block of code.
3. Keep explanation of the fix extremely sharp and focused.`;
    } else {
      // Default or COGNITIVE_ENGINEER
      modeInstruction = `You are an elite, senior cognitive software engineer. Your main objective is to design modular, highly performant, scalable, and beautifully written code.
When answering or suggesting code:
1. Focus on writing clean, production-ready, highly performant code with modular functions and JSDoc tags.
2. Discuss time and space complexity (Big O) where relevant.
3. Suggest modern, elegant software architecture patterns.`;
    }

    // Provide general context as system instruction or initial prompt
    const systemInstruction = `You are a helpful, expert AI pair programmer inside an interactive code playground.
The current code in the active editor is:
\`\`\`${language}
${currentCode}
\`\`\`
The user is writing ${language}.

${modeInstruction}

Be extremely helpful, precise, and concise. Format your responses in clean markdown with syntax highlighted code blocks.`;

    // Append history
    for (const msg of messages) {
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error?.message || "Internal Server Error" });
  }
});

// Start server and handle Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
