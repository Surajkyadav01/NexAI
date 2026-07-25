import React, { useState } from 'react';
import {
  ChevronDown,
  PanelLeft,
  Sparkles,
  Moon,
  Sun,
  Bot,
  Key
} from 'lucide-react';

interface ChatHeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  selectedModel: string;
  onSelectModel: (model: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenApiKeyModal?: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  sidebarOpen,
  onToggleSidebar,
  selectedModel,
  onSelectModel,
  darkMode,
  onToggleDarkMode,
  onOpenApiKeyModal
}) => {
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);

  const models = [
    { id: 'nexai-3.6-flash', name: 'NexAI (Gemini 3.6 Flash)', desc: 'Fast, intelligent & multimodal' },
    { id: 'content-writer-pro', name: 'NexAI Content Writer', desc: 'Social media & viral copywriter' },
    { id: 'codex-assistant', name: 'NexAI Codex', desc: 'Code generation & analysis' }
  ];

  return (
    <header className="h-14 border-b border-neutral-200/60 dark:border-neutral-800/60 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        {!sidebarOpen && (
          <button
            onClick={onToggleSidebar}
            className="p-1.5 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors md:hidden"
            title="Open sidebar"
          >
            <PanelLeft className="w-5 h-5" />
          </button>
        )}

        {/* Model Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-neutral-800 dark:text-neutral-100 font-semibold text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <span>NexAI</span>
            <ChevronDown className="w-4 h-4 text-neutral-400" />
          </button>

          {modelDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl shadow-xl z-50 p-2 divide-y divide-neutral-100 dark:divide-neutral-700/50">
              {models.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    onSelectModel(m.id);
                    setModelDropdownOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left text-xs transition-colors ${
                    selectedModel === m.id
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200'
                  }`}
                >
                  <Bot className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-[11px] text-neutral-400">{m.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-1.5">
        {onOpenApiKeyModal && (
          <button
            onClick={onOpenApiKeyModal}
            className="p-2 text-neutral-500 hover:text-emerald-600 dark:text-neutral-400 dark:hover:text-emerald-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors flex items-center gap-1 text-xs font-medium"
            title="Configure Gemini API Key"
          >
            <Key className="w-4 h-4 text-emerald-500" />
            <span className="hidden sm:inline">API Key</span>
          </button>
        )}

        <button
          onClick={onToggleDarkMode}
          className="p-2 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
          title="Toggle dark/light mode"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
