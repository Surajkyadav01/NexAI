import { GoogleGenAI } from "@google/genai";

export function getStoredGeminiApiKey(): string {
  const localKey = localStorage.getItem('nexai_gemini_api_key');
  if (localKey && localKey.trim()) return localKey.trim();

  const viteKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
  if (viteKey && viteKey.trim()) return viteKey.trim();

  const plainKey = (import.meta as any).env?.GEMINI_API_KEY;
  if (plainKey && plainKey.trim()) return plainKey.trim();

  return '';
}

export function saveGeminiApiKey(key: string): void {
  if (key && key.trim()) {
    localStorage.setItem('nexai_gemini_api_key', key.trim());
  } else {
    localStorage.removeItem('nexai_gemini_api_key');
  }
}

export interface ChatRequestParams {
  messages: any[];
  systemInstruction?: string;
  enableSearchGrounding?: boolean;
  contentLanguage?: string;
}

export async function callChatApi(params: ChatRequestParams): Promise<{ content: string; sources?: any[] }> {
  // 1. Try calling full-stack backend API first
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data && data.content) {
        return { content: data.content, sources: data.sources };
      }
    }
  } catch (backendError) {
    console.warn("Backend API not reachable or static host detected, using client-side Gemini:", backendError);
  }

  // 2. Client-side fallback using @google/genai (For GitHub Pages / Static Hosting)
  const apiKey = getStoredGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_KEY_REQUIRED");
  }

  const ai = new GoogleGenAI({ apiKey });

  const { messages, systemInstruction, enableSearchGrounding, contentLanguage } = params;

  // Detect language preferences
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

  // Format contents array
  const contents: any[] = [];
  for (const msg of messages) {
    const parts: any[] = [];
    if (msg.content && msg.content.trim()) {
      parts.push({ text: msg.content });
    }
    if (msg.attachments && Array.isArray(msg.attachments)) {
      for (const att of msg.attachments) {
        if (att.dataUrl && att.mimeType) {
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

  let sources: any[] | undefined = undefined;
  const candidate = response.candidates?.[0];
  if (candidate?.groundingMetadata?.groundingChunks) {
    sources = candidate.groundingMetadata.groundingChunks
      .map((chunk: any) => chunk.web)
      .filter((web: any) => web && web.uri && web.title);
  }

  return { content: responseText, sources };
}

export async function callGenerateTitleApi(prompt: string): Promise<string> {
  try {
    const res = await fetch('/api/generate-title', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data && data.title) return data.title;
    }
  } catch (err) {
    // ignore
  }

  const apiKey = getStoredGeminiApiKey();
  if (!apiKey) return prompt.slice(0, 30);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: `Generate a concise 3-5 word title for a conversation starting with this user message: "${prompt}". Return ONLY the title text.` }]
        }
      ]
    });
    return response.text?.trim().replace(/^["']|["']$/g, '') || prompt.slice(0, 30);
  } catch {
    return prompt.slice(0, 30);
  }
}
