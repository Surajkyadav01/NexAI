import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Copy,
  Check,
  Volume2,
  VolumeX,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  Sparkles,
  User,
  Globe
} from 'lucide-react';
import { ChatMessage } from '../types';

interface ChatMessageItemProps {
  message: ChatMessage;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ message }) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleSpeak = () => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        window.speechSynthesis.cancel(); // Stop any existing
        const utterance = new SpeechSynthesisUtterance(message.content);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      }
    } else {
      alert('Text-to-speech is not supported in this browser.');
    }
  };

  return (
    <div
      className={`py-6 px-4 sm:px-6 md:px-12 w-full transition-colors ${
        isUser
          ? 'bg-transparent'
          : 'bg-neutral-50/70 dark:bg-neutral-800/40 border-y border-neutral-100 dark:border-neutral-800/50'
      }`}
    >
      <div className="max-w-3xl mx-auto flex gap-4 sm:gap-6">
        {/* Avatar */}
        <div className="shrink-0">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-200 font-medium text-sm">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 space-y-3 min-w-0">
          {/* Header role name */}
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm text-neutral-800 dark:text-neutral-200">
              {isUser ? 'You' : 'NexAI'}
            </span>

            {/* Actions for Assistant */}
            {!isUser && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handleToggleSpeak}
                  className={`p-1.5 rounded-lg text-xs transition-colors ${
                    isSpeaking
                      ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/40'
                      : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700/60'
                  }`}
                  title={isSpeaking ? 'Stop speaking' : 'Read out loud'}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={handleCopy}
                  className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700/60 text-xs transition-colors flex items-center gap-1"
                  title="Copy message"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            )}
          </div>

          {/* Attachments preview if present */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {message.attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 max-w-xs shadow-sm"
                >
                  {att.type === 'image' && att.dataUrl ? (
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      className="w-10 h-10 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 rounded-lg">
                      <FileText className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0 text-xs">
                    <div className="font-medium text-neutral-700 dark:text-neutral-200 truncate">
                      {att.name}
                    </div>
                    <div className="text-neutral-400">
                      {(att.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Preset Badge if applied */}
          {message.platformPreset && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
              <Sparkles className="w-3.5 h-3.5" />
              Content Writer: {message.platformPreset}
            </div>
          )}

          {/* Thinking state indicator */}
          {message.isThinking ? (
            <div className="flex items-center gap-2 text-neutral-400 py-2">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
              <span className="text-sm italic">Writing content...</span>
            </div>
          ) : (
            /* Markdown Content */
            <div className="prose dark:prose-invert max-w-none text-neutral-800 dark:text-neutral-100 text-sm sm:text-base leading-relaxed break-words">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  pre({ children }: any) {
                    return <div className="my-4">{children}</div>;
                  },
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const isBlock = !inline && (match || String(children).includes('\n'));
                    return isBlock ? (
                      <div className="relative rounded-xl overflow-hidden bg-neutral-900 text-neutral-100 border border-neutral-800">
                        <div className="flex items-center justify-between px-4 py-1.5 bg-neutral-950/80 border-b border-neutral-800 text-xs text-neutral-400 font-mono">
                          <span>{match ? match[1] : 'code'}</span>
                        </div>
                        <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed">
                          <code className={className} {...props}>
                            {children}
                          </code>
                        </pre>
                      </div>
                    ) : (
                      <code
                        className="px-1.5 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 font-mono text-xs text-blue-600 dark:text-blue-400"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Search Grounding Sources */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-4 pt-3 border-t border-neutral-200/60 dark:border-neutral-700/60">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-2">
                <Globe className="w-3.5 h-3.5 text-blue-500" />
                <span>Web Sources Referenced</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {message.sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-xs"
                  >
                    <span className="truncate max-w-xs">{src.title}</span>
                    <ExternalLink className="w-3 h-3 text-neutral-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
