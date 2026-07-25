import React, { useState } from 'react';
import {
  SquarePen,
  Search,
  PanelLeftClose,
  PanelLeft,
  Image as ImageIcon,
  Library,
  Puzzle,
  FolderKanban,
  Code2,
  MoreHorizontal,
  Trash2,
  Pencil,
  Check,
  Pin,
  MessageSquare,
  Sparkles,
  Sun,
  Moon,
  X
} from 'lucide-react';
import { Conversation, ActiveTab } from '../types';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  isOpen,
  onToggleOpen,
  activeTab,
  onSelectTab,
  darkMode,
  onToggleDarkMode
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveRename = (id: string) => {
    const trimmed = editTitle.trim();
    if (trimmed) {
      onRenameConversation(id, trimmed);
    }
    setEditingId(null);
  };

  return (
    <>
      {/* Search Modal Overlay */}
      {isSearchModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 backdrop-blur-xs flex items-start justify-center pt-20 p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-neutral-800 w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-2xl overflow-hidden flex flex-col max-h-[70vh]">
            {/* Search Input Bar */}
            <div className="p-3 border-b border-neutral-200/80 dark:border-neutral-700/80 flex items-center gap-2.5 bg-neutral-50/50 dark:bg-neutral-900/50">
              <Search className="w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="text"
                placeholder="Search chat history..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full bg-transparent border-none text-sm text-neutral-900 dark:text-neutral-100 focus:outline-hidden placeholder:text-neutral-400"
              />
              <button
                onClick={() => {
                  setIsSearchModalOpen(false);
                  setSearchQuery('');
                }}
                className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Results List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              <div className="px-3 py-1 text-[10px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                Recent Chats
              </div>
              {filteredConversations.length === 0 ? (
                <div className="p-6 text-center text-xs text-neutral-400 italic">
                  No matching chat history found
                </div>
              ) : (
                filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onSelectTab('chat');
                      setIsSearchModalOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl text-left hover:bg-neutral-100 dark:hover:bg-neutral-700/60 transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <MessageSquare className="w-4 h-4 text-neutral-400 group-hover:text-blue-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                          {conv.title || 'New Chat'}
                        </div>
                        <div className="text-[10px] text-neutral-400 truncate mt-0.5">
                          {conv.messages?.length || 0} messages • {new Date(conv.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onToggleOpen}
          className="md:hidden fixed inset-0 bg-black/50 z-30 backdrop-blur-xs"
        />
      )}

      {/* Mini Collapsed Sidebar Rail (Visible on md+ screens when sidebar is closed) */}
      {!isOpen && (
        <aside className="hidden md:flex flex-col items-center justify-between w-14 py-3 bg-neutral-50 dark:bg-neutral-900 border-r border-neutral-200/80 dark:border-neutral-800/80 h-full shrink-0 z-30 select-none">
          {/* Top Icons */}
          <div className="flex flex-col items-center gap-2">
            {/* Sidebar Toggle / Expand */}
            <button
              onClick={onToggleOpen}
              className="p-2.5 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-xl transition-colors mb-1"
              title="Open sidebar"
            >
              <PanelLeft className="w-5 h-5" />
            </button>

            {/* 1. New Chat Icon */}
            <button
              onClick={() => {
                onNewChat();
                onSelectTab('chat');
              }}
              className="p-2.5 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 rounded-xl transition-colors"
              title="New chat"
            >
              <SquarePen className="w-5 h-5" />
            </button>

            {/* 2. Search Icon */}
            <button
              onClick={() => setIsSearchModalOpen(true)}
              className="p-2.5 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 rounded-xl transition-colors"
              title="Search chats"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* 3. Recent History Icon */}
            <button
              onClick={onToggleOpen}
              className="p-2.5 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 rounded-xl transition-colors"
              title="Recent history"
            >
              <MessageSquare className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom Avatar / Theme */}
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={onToggleDarkMode}
              className="p-2 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-xl transition-colors"
              title="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <div
              className="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 flex items-center justify-center text-xs font-semibold shadow-xs border border-neutral-300/50 dark:border-neutral-700/50 cursor-pointer hover:bg-neutral-300 dark:hover:bg-neutral-700 transition-colors"
              title="User Profile"
            >
              SY
            </div>
          </div>
        </aside>
      )}

      {/* Expanded Sidebar Drawer */}
      <aside
        className={`fixed md:static top-0 left-0 bottom-0 z-40 w-64 bg-neutral-50 dark:bg-neutral-900 border-r border-neutral-200/80 dark:border-neutral-800/80 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:hidden'
        }`}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between p-3.5 border-b border-neutral-200/60 dark:border-neutral-800/60">
          <button
            onClick={() => onSelectTab('chat')}
            className="flex items-center gap-2 font-semibold text-neutral-800 dark:text-neutral-100 text-sm hover:opacity-80 transition-opacity"
          >
            <div className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span>NexAI</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowSearchInput(!showSearchInput)}
              className="p-1.5 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-lg transition-colors"
              title="Search conversations"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleOpen}
              className="p-1.5 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-lg transition-colors"
              title="Close sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Overlay if active */}
        {showSearchInput && (
          <div className="p-2 bg-neutral-100 dark:bg-neutral-800 border-b border-neutral-200/60 dark:border-neutral-700/60 animate-in fade-in duration-150">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 absolute left-2.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search history..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full pl-8 pr-7 py-1 text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:outline-hidden focus:border-blue-500 text-neutral-800 dark:text-neutral-100"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={() => {
              onNewChat();
              onSelectTab('chat');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-neutral-200/70 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 text-neutral-800 dark:text-neutral-100 text-sm font-medium transition-colors shadow-xs"
          >
            <SquarePen className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
            <span>New chat</span>
          </button>
        </div>

        {/* Menu Items */}
        <div className="px-2 py-1 space-y-0.5 border-b border-neutral-200/60 dark:border-neutral-800/60">
          <button
            onClick={() => onSelectTab('images')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              activeTab === 'images'
                ? 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-purple-500" />
            <span>Images</span>
          </button>

          <button
            onClick={() => onSelectTab('library')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              activeTab === 'library'
                ? 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50'
            }`}
          >
            <Library className="w-4 h-4 text-blue-500" />
            <span>Library & Content Templates</span>
          </button>

          <button
            onClick={() => onSelectTab('plugins')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              activeTab === 'plugins'
                ? 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50'
            }`}
          >
            <Puzzle className="w-4 h-4 text-emerald-500" />
            <span>Plugins</span>
          </button>

          <button
            onClick={() => onSelectTab('projects')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              activeTab === 'projects'
                ? 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50'
            }`}
          >
            <FolderKanban className="w-4 h-4 text-amber-500" />
            <span>Projects</span>
          </button>

          <button
            onClick={() => onSelectTab('codex')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              activeTab === 'codex'
                ? 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50'
            }`}
          >
            <Code2 className="w-4 h-4 text-rose-500" />
            <span>Codex</span>
          </button>
        </div>

        {/* Recents Chat History */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
          <div className="px-3 py-1 text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
            Recents
          </div>

          {filteredConversations.length === 0 ? (
            <div className="px-3 py-4 text-xs text-neutral-400 italic text-center">
              {searchQuery ? 'No matching history' : 'No chats yet'}
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isActive = activeConversationId === conv.id && activeTab === 'chat';
              const isEditing = editingId === conv.id;

              if (isEditing) {
                return (
                  <div
                    key={conv.id}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-white dark:bg-neutral-800 border border-blue-500 shadow-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 text-blue-500" />
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveRename(conv.id);
                        } else if (e.key === 'Escape') {
                          setEditingId(null);
                        }
                      }}
                      autoFocus
                      className="w-full text-xs bg-transparent border-none focus:outline-hidden text-neutral-900 dark:text-neutral-100 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveRename(conv.id)}
                      className="p-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-md shrink-0 transition-colors"
                      title="Save name"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-md shrink-0 transition-colors"
                      title="Cancel"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={conv.id}
                  className={`group relative flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-neutral-200/80 dark:bg-neutral-800 font-medium text-neutral-900 dark:text-white'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50'
                  }`}
                  onClick={() => {
                    onSelectConversation(conv.id);
                    onSelectTab('chat');
                  }}
                  onDoubleClick={() => {
                    setEditingId(conv.id);
                    setEditTitle(conv.title || 'New Chat');
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-12">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                    <span className="truncate">{conv.title || 'New Chat'}</span>
                  </div>

                  {/* Rename and Delete buttons on hover */}
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 absolute right-1.5 bg-neutral-200/90 dark:bg-neutral-800/90 px-1 py-0.5 rounded-lg backdrop-blur-xs transition-opacity shadow-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(conv.id);
                        setEditTitle(conv.title || 'New Chat');
                      }}
                      className="p-1 text-neutral-500 hover:text-blue-600 dark:text-neutral-400 dark:hover:text-blue-400 hover:bg-white/60 dark:hover:bg-neutral-700 rounded-md transition-colors"
                      title="Rename chat"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      className="p-1 text-neutral-500 hover:text-rose-500 dark:text-neutral-400 dark:hover:text-rose-400 hover:bg-white/60 dark:hover:bg-neutral-700 rounded-md transition-colors"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Settings & Theme Toggle */}
        <div className="p-3 border-t border-neutral-200/60 dark:border-neutral-800/60 flex items-center justify-between">
          <button
            onClick={onToggleDarkMode}
            className="flex items-center gap-2.5 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-neutral-600" />
                <span>Dark mode</span>
              </>
            )}
          </button>

          <span className="text-[10px] text-neutral-400 dark:text-neutral-600">
            Gemini 2.5
          </span>
        </div>
      </aside>
    </>
  );
};
