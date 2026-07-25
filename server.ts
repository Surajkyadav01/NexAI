import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

function getAi() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in process.env");
  }
  return new GoogleGenAI({ apiKey });
}

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
});

// Chat & Content Generation Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, systemInstruction, enableSearchGrounding, contentLanguage } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    const ai = getAi();

    // Check last user message for explicit Hindi keywords
    const lastUserMsg = messages.filter((m: any) => m.role === "user").slice(-1)[0]?.content || "";
    const hasHindiKeywords = /hindi|हिंदी|हिंदी में|hindi me|in hindi|hindi main/i.test(lastUserMsg);
    const hasHinglishKeywords = /hinglish|hinglish me/i.test(lastUserMsg);

    let effectiveLanguage = contentLanguage || "english";
    if (hasHindiKeywords) effectiveLanguage = "hindi";
    if (hasHinglishKeywords) effectiveLanguage = "hinglish";

    let languageDirective = "";
    if (effectiveLanguage === "hindi") {
      languageDirective =
        " CRITICAL LANGUAGE MANDATE: The user has selected or requested HINDI. You MUST write the ENTIRE primary response in pure, high-quality, natural Hindi (हिंदी) using the Devanagari script. Ensure proper Hindi grammar and natural vocabulary.";
    } else if (effectiveLanguage === "hinglish") {
      languageDirective =
        " CRITICAL LANGUAGE MANDATE: Write the ENTIRE response in natural Hinglish (Hindi written using Roman/English characters, e.g., 'Aapke business ke liye best tips...').";
    } else if (effectiveLanguage === "auto") {
      languageDirective =
        " LANGUAGE DIRECTIVE: Detect user prompt language. If the user prompt is in Hindi or requests Hindi, respond in pure Hindi (हिंदी). Otherwise respond in fluent English.";
    } else {
      languageDirective =
        " LANGUAGE DIRECTIVE: Default to writing in articulate, fluent English unless the user explicitly requests Hindi or another language in their prompt.";
    }

    // Convert chat history to Gemini API format
    const contents: any[] = [];

    for (const msg of messages) {
      const parts: any[] = [];

      // Include text content
      if (msg.content && msg.content.trim()) {
        parts.push({ text: msg.content });
      }

      // Include attachments if present (e.g. image, text, document base64)
      if (msg.attachments && Array.isArray(msg.attachments)) {
        for (const att of msg.attachments) {
          if (att.dataUrl && att.mimeType) {
            // Strip data URL prefix if present
            const base64Data = att.dataUrl.includes(",")
              ? att.dataUrl.split(",")[1]
              : att.dataUrl;

            parts.push({
              inlineData: {
                mimeType: att.mimeType,
                data: base64Data,
              },
            });
          }
        }
      }

      // Ensure parts is not empty
      if (parts.length === 0) {
        parts.push({ text: "..." });
      }

      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts,
      });
    }

    const defaultSystemInstruction =
      "You are NexAI, an intelligent, helpful, articulate AI assistant and expert content writer in both English and Hindi (हिंदी). You format your output cleanly using markdown with high readability, bold section headers, and lists when helpful.";

    const config: any = {
      systemInstruction: (systemInstruction || defaultSystemInstruction) + languageDirective,
    };

    if (enableSearchGrounding) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config,
    });

    const responseText = response.text || "I apologize, I could not generate a response.";

    // Extract search grounding sources if present
    const sources: { title: string; url: string }[] = [];
    const candidate = response.candidates?.[0];
    if (candidate?.groundingMetadata?.groundingChunks) {
      for (const chunk of candidate.groundingMetadata.groundingChunks) {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || chunk.web.uri,
            url: chunk.web.uri,
          });
        }
      }
    }

    return res.json({
      content: responseText,
      sources: sources.length > 0 ? sources : undefined,
    });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    return res.status(500).json({
      error: error.message || "Failed to process request",
    });
  }
});

// Generate Title for a new conversation
app.post("/api/generate-title", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.json({ title: "New Chat" });
    }

    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Generate a concise 3-5 word title summarizing this user request: "${prompt}". Return ONLY the plain title string without quotes or punctuation.`,
            },
          ],
        },
      ],
    });

    const title = response.text?.trim().replace(/^["']|["']$/g, "") || "New Chat";
    return res.json({ title });
  } catch (error) {
    console.error("Error generating title:", error);
    return res.json({ title: "New Chat" });
  }
});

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
    console.log(`NexAI App server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
