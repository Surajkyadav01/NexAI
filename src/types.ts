export interface MessageAttachment {
  id: string;
  name: string;
  type: string; // 'image' | 'document' | 'audio' | 'code' | 'other'
  size: number;
  dataUrl?: string; // base64 representation
  mimeType?: string;
}

export interface GroundingSource {
  title: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  attachments?: MessageAttachment[];
  platformPreset?: string;
  sources?: GroundingSource[];
  isThinking?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  pinned?: boolean;
  messages: ChatMessage[];
  category?: 'general' | 'social_media' | 'coding' | 'writing' | 'projects';
}

export interface SocialPreset {
  id: string;
  platform: 'facebook' | 'instagram' | 'linkedin' | 'twitter' | 'tiktok' | 'youtube' | 'blog' | 'email' | 'general_writer';
  title: string;
  subtitle: string;
  iconName: string;
  color: string;
  systemInstruction: string;
  defaultPrompt: string;
  tones: string[];
}

export type ContentLanguage = 'english' | 'hindi' | 'hinglish' | 'auto';

export type ActiveTab = 'chat' | 'images' | 'library' | 'plugins' | 'projects' | 'codex' | 'more';
