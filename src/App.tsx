import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  ArrowUp,
  Mic,
  Globe,
  Sparkles,
  Paperclip,
  X,
  FileText,
  PanelLeft,
  ChevronDown
} from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { ChatHeader } from './components/ChatHeader';
import { ChatMessageItem } from './components/ChatMessageItem';
import { VoiceInputButton } from './components/VoiceInputButton';
import { LanguageSelectorMenu } from './components/LanguageSelectorMenu';
import { ContentWriterPopover } from './components/ContentWriterPopover';
import { ImageGeneratorView } from './components/ImageGeneratorView';
import { LibraryView } from './components/LibraryView';
import { CodexView } from './components/CodexView';
import { callChatApi, callGenerateTitleApi } from './lib/geminiService';
import {
  Conversation,
  ChatMessage,
  SocialPreset,
  ActiveTab,
  MessageAttachment,
  ContentLanguage
} from './types';
import {
  getOrCreateUserId,
  saveConversationToFirestore,
  deleteConversationFromFirestore,
  subscribeToConversations,
  testFirestoreConnection
} from './lib/firebase';

export default function App() {
  const [userId] = useState<string>(() => getOrCreateUserId());
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');

  // Input state
  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<SocialPreset | null>(null);
  const [selectedTone, setSelectedTone] = useState<string>('');
  const [searchGrounding, setSearchGrounding] = useState(false);
  const [contentLanguage, setContentLanguage] = useState<ContentLanguage>('auto');
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('nexai_theme') === 'dark';
  });
  const [selectedModel, setSelectedModel] = useState('nexai-3.6-flash');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('nexai_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('nexai_theme', 'light');
    }
  }, [darkMode]);

  // Firestore connection test & subscription for history
  useEffect(() => {
    testFirestoreConnection();
    const uid = getOrCreateUserId();
    const unsubscribe = subscribeToConversations(uid, (firestoreConvs) => {
      setConversations(firestoreConvs);
    });

    return () => unsubscribe();
  }, []);

  // Current conversation
  const currentConversation = conversations.find((c) => c.id === activeConversationId);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentConversation?.messages, isLoadingResponse]);

  // Handle New Chat
  const handleNewChat = () => {
    const newId = 'conv_' + Date.now();
    setActiveConversationId(newId);
    setInputText('');
    setAttachments([]);
    setSelectedPreset(null);
  };

  // Handle File Uploads
  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const newAtt: MessageAttachment = {
          id: 'att_' + Math.random().toString(36).substring(2, 9),
          name: file.name,
          type: file.type.startsWith('image/') ? 'image' : 'document',
          size: file.size,
          dataUrl,
          mimeType: file.type || 'application/octet-stream'
        };
        setAttachments((prev) => [...prev, newAtt]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Handle Select Content Writer Preset
  const handleSelectPreset = (preset: SocialPreset, tone?: string) => {
    setSelectedPreset(preset);
    setSelectedTone(tone || preset.tones[0]);
    if (!inputText) {
      setInputText(preset.defaultPrompt);
    }
  };

  // Handle Submit Chat Message
  const handleSubmitMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if ((!trimmed && attachments.length === 0) || isLoadingResponse) return;

    // Create user message
    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
      attachments: attachments.length > 0 ? [...attachments] : undefined,
      platformPreset: selectedPreset ? selectedPreset.title : undefined
    };

    // Ensure conversation exists
    let convId = activeConversationId;
    let existingConv = currentConversation;
    const currentUid = userId || getOrCreateUserId();

    if (!convId || !existingConv) {
      convId = 'conv_' + Date.now();
      setActiveConversationId(convId);
      existingConv = {
        id: convId,
        title: trimmed.slice(0, 30) || 'New Conversation',
        userId: currentUid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: []
      };
    } else if (!existingConv.userId) {
      existingConv.userId = currentUid;
    }

    const updatedMessages = [...existingConv.messages, userMsg];

    // Save prompt message immediately to Firestore so context is stored permanently
    const convWithUserMsg: Conversation = {
      ...existingConv,
      userId: currentUid,
      updatedAt: new Date().toISOString(),
      messages: updatedMessages
    };
    await saveConversationToFirestore(convWithUserMsg);

    // Placeholder Assistant Thinking message
    const thinkingMsg: ChatMessage = {
      id: 'msg_think_' + Date.now(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isThinking: true
    };

    const conversationWithThinking: Conversation = {
      ...convWithUserMsg,
      updatedAt: new Date().toISOString(),
      messages: [...updatedMessages, thinkingMsg]
    };

    // Update state locally first
    setConversations((prev) => {
      const idx = prev.findIndex((c) => c.id === convId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = conversationWithThinking;
        return copy;
      }
      return [conversationWithThinking, ...prev];
    });

    // Clear inputs
    setInputText('');
    setAttachments([]);
    const presetUsed = selectedPreset;
    const toneUsed = selectedTone;
    setSelectedPreset(null);
    setIsLoadingResponse(true);

    try {
      // Determine system instruction
      let systemInstruction = presetUsed
        ? `${presetUsed.systemInstruction} Tone requirement: ${toneUsed}.`
        : 'You are NexAI, an intelligent AI assistant and expert content writer in both English and Hindi (हिंदी). Respond articulately in formatted markdown with clean headings, lists, and high readability.';

      // Call Gemini API (Hybrid backend Express / client-side static fallback)
      const data = await callChatApi({
        messages: updatedMessages,
        systemInstruction,
        enableSearchGrounding: searchGrounding,
        contentLanguage: contentLanguage
      });

      const assistantMsg: ChatMessage = {
        id: 'msg_' + Date.now(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date().toISOString(),
        sources: data.sources
      };

      const finalMessages = [...updatedMessages, assistantMsg];

      // Generate Title if first turn
      let convTitle = existingConv.title;
      if (updatedMessages.length <= 2) {
        try {
          convTitle = await callGenerateTitleApi(trimmed);
        } catch (err) {
          console.warn('Title generation failed:', err);
        }
      }

      const finalConv: Conversation = {
        ...existingConv,
        title: convTitle,
        updatedAt: new Date().toISOString(),
        messages: finalMessages
      };

      // Save to Firestore
      await saveConversationToFirestore(finalConv);

      // Update state
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === convId);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = finalConv;
          return copy;
        }
        return [finalConv, ...prev];
      });
    } catch (err: any) {
      console.error('Chat request error:', err);

      let errText = `⚠️ Sorry, an error occurred: ${err.message || 'Failed to connect to AI server.'}`;
      if (err.message === 'GEMINI_KEY_REQUIRED') {
        errText = `🔑 **Gemini API Key Required**

Please ensure \`VITE_GEMINI_API_KEY\` is added in your **Vercel Project Settings ➔ Environment Variables** and redeploy the app.`;
      }

      const errorMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        role: 'assistant',
        content: errText,
        timestamp: new Date().toISOString()
      };

      const errorConv: Conversation = {
        ...existingConv,
        updatedAt: new Date().toISOString(),
        messages: [...updatedMessages, errorMsg]
      };

      await saveConversationToFirestore(errorConv);
    } finally {
      setIsLoadingResponse(false);
    }
  };

  // Delete Conversation
  const handleDeleteConversation = async (id: string) => {
    await deleteConversationFromFirestore(id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
  };

  // Rename Conversation
  const handleRenameConversation = async (id: string, newTitle: string) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const targetConv = conversations.find((c) => c.id === id);
    if (!targetConv) return;

    const updatedConv: Conversation = {
      ...targetConv,
      title: trimmed,
      updatedAt: new Date().toISOString()
    };

    await saveConversationToFirestore(updatedConv);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? updatedConv : c))
    );
  };

  const renderInputBox = () => (
    <div className="max-w-3xl mx-auto relative w-full">
      {/* Active Preset Banner */}
      {selectedPreset && (
        <div className="flex items-center justify-between px-3 py-1.5 mb-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-300 animate-in fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>
              <strong>Content Writer:</strong> {selectedPreset.title} ({selectedTone}) &bull;{' '}
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {contentLanguage === 'hindi'
                  ? '🇮🇳 Hindi (हिंदी)'
                  : contentLanguage === 'hinglish'
                  ? '💬 Hinglish'
                  : contentLanguage === 'english'
                  ? '🇬🇧 English'
                  : '🌐 Auto'}
              </span>
            </span>
          </div>
          <button
            onClick={() => setSelectedPreset(null)}
            className="p-1 hover:bg-blue-200/50 rounded-lg"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Attachments Chips */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2 px-1">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs"
            >
              <FileText className="w-3.5 h-3.5 text-blue-500" />
              <span className="truncate max-w-[150px]">{att.name}</span>
              <button
                onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Container */}
      <form
        onSubmit={handleSubmitMessage}
        className="relative flex items-center bg-neutral-100/90 dark:bg-neutral-800/90 border border-neutral-200/80 dark:border-neutral-700/80 rounded-3xl p-2.5 shadow-lg backdrop-blur-md focus-within:border-neutral-400 dark:focus-within:border-neutral-500 transition-all"
      >
        {/* Plus Icon Button for Content Writer options */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsPopoverOpen(!isPopoverOpen)}
            className="p-2 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-700 rounded-full transition-colors shrink-0"
            title="Content Writer options & attachments (+)"
          >
            <Plus className={`w-5 h-5 transition-transform ${isPopoverOpen ? 'rotate-45' : ''}`} />
          </button>

          {/* Popover */}
          <ContentWriterPopover
            isOpen={isPopoverOpen}
            onClose={() => setIsPopoverOpen(false)}
            onSelectPreset={handleSelectPreset}
            onFileUpload={handleFileUpload}
            searchGrounding={searchGrounding}
            onToggleSearchGrounding={() => setSearchGrounding(!searchGrounding)}
            contentLanguage={contentLanguage}
            onSelectLanguage={setContentLanguage}
          />
        </div>

        {/* Main Text Area */}
        <textarea
          ref={textareaRef}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmitMessage();
            }
          }}
          placeholder={
            selectedPreset
              ? `Enter details for ${selectedPreset.title} (${contentLanguage === 'hindi' ? 'हिंदी में' : 'in ' + contentLanguage})...`
              : contentLanguage === 'hindi'
              ? "कुछ भी पूछें या हिंदी में लिखें..."
              : "Ask anything..."
          }
          rows={1}
          className="flex-1 bg-transparent border-0 focus:outline-hidden text-sm sm:text-base px-3 text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 resize-none max-h-32 min-h-[24px]"
        />

        {/* Right side controls: Search status, Language Menu, Voice Microphone, Send */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Search grounding badge */}
          {searchGrounding && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-medium">
              <Globe className="w-3 h-3" />
              Search
            </span>
          )}

          {/* Language Selector Popover Menu next to Microphone */}
          <LanguageSelectorMenu
            currentLanguage={contentLanguage}
            onSelectLanguage={setContentLanguage}
          />

          {/* Microphone Voice button */}
          <VoiceInputButton
            onTranscript={(transcript) => {
              setInputText((prev) => (prev ? prev + ' ' + transcript : transcript));
            }}
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={(!inputText.trim() && attachments.length === 0) || isLoadingResponse}
            className="p-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-900 disabled:opacity-30 disabled:hover:bg-neutral-900 dark:disabled:hover:bg-white rounded-full transition-all duration-200 shadow-sm"
            title="Send message"
          >
            <ArrowUp className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </form>

      <div className="mt-2 text-center text-[11px] text-neutral-400 dark:text-neutral-500">
        NexAI can make mistakes. Verify important info.
      </div>
    </div>
  );

  return (
    <div className="flex h-[100dvh] w-screen overflow-hidden bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 font-sans">
      {/* Left Sidebar */}
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(id) => setActiveConversationId(id)}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
        isOpen={sidebarOpen}
        onToggleOpen={() => setSidebarOpen(!sidebarOpen)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 relative overflow-hidden bg-white dark:bg-neutral-900">
        <ChatHeader
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        />

        {/* Tab Router Views */}
        {activeTab === 'images' && <ImageGeneratorView />}
        {activeTab === 'library' && (
          <LibraryView
            onSelectPreset={(preset) => {
              handleSelectPreset(preset);
              setActiveTab('chat');
            }}
          />
        )}
        {activeTab === 'codex' && <CodexView />}

        {/* Primary Chat Tab View */}
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden">
            {currentConversation && currentConversation.messages.length > 0 ? (
              <>
                {/* Message Stream */}
                <div className="flex-1 overflow-y-auto">
                  <div className="pb-32 sm:pb-36">
                    {currentConversation.messages.map((msg) => (
                      <ChatMessageItem key={msg.id} message={msg} />
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                {/* Bottom Floating Input Bar for Active Chat */}
                <div className="absolute bottom-0 left-0 right-0 p-2.5 sm:p-4 pb-3 sm:pb-4 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-neutral-900 dark:via-neutral-900/95 dark:to-transparent z-10">
                  {renderInputBox()}
                </div>
              </>
            ) : (
              /* Center Hero View when no messages */
              <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto">
                <div className="w-full max-w-3xl mx-auto flex flex-col items-center space-y-5 sm:space-y-6 my-auto py-6 animate-in fade-in duration-300">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/20 shrink-0">
                    <Sparkles className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>

                  <div className="space-y-2 sm:space-y-3 text-center max-w-xl">
                    <h1 className="text-2xl sm:text-3xl font-semibold text-neutral-800 dark:text-neutral-100">
                      What’s on your mind today?
                    </h1>
                    <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      Ask anything or write high-performing content in English or Hindi (हिंदी) for Facebook, Instagram, LinkedIn, Blogs, and Emails.
                    </p>
                  </div>

                  {/* Centered Search / Input Box */}
                  <div className="w-full px-1">
                    {renderInputBox()}
                  </div>

                  {/* Quick Starter Chips */}
                  <div className="flex flex-wrap justify-center gap-2 pt-1 max-w-2xl">
                    {[
                      { label: '✍️ Write Blog Post', prompt: 'Write an engaging blog post about modern AI technology.' },
                      { label: '📧 Draft Email', prompt: 'Help me draft a professional email to my team.' },
                      { label: '📱 Social Media Post', prompt: 'Create 3 catchy social media captions for Instagram.' },
                      { label: '💡 Brainstorm Ideas', prompt: 'Give me 5 creative business ideas for 2026.' }
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        onClick={() => {
                          setInputText(chip.prompt);
                        }}
                        className="px-3 py-1.5 rounded-full text-xs bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 transition-colors border border-neutral-200/60 dark:border-neutral-700/60"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
