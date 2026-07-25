import React, { useState, useRef, useEffect } from 'react';
import { Check, Languages, ChevronUp } from 'lucide-react';
import { ContentLanguage } from '../types';

interface LanguageSelectorMenuProps {
  currentLanguage: ContentLanguage;
  onSelectLanguage: (lang: ContentLanguage) => void;
}

export const LanguageSelectorMenu: React.FC<LanguageSelectorMenuProps> = ({
  currentLanguage,
  onSelectLanguage,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages: { id: ContentLanguage; icon: React.ReactNode; label: string; sub: string }[] = [
    {
      id: 'auto',
      icon: <Languages className="w-3.5 h-3.5 text-blue-500 shrink-0" />,
      label: 'Auto Detect',
      sub: 'Default / Prompt Match',
    },
    {
      id: 'english',
      icon: <span className="text-sm">🇬🇧</span>,
      label: 'English',
      sub: 'Forced English',
    },
    {
      id: 'hindi',
      icon: <span className="text-sm">🇮🇳</span>,
      label: 'Hindi (हिंदी)',
      sub: 'Devanagari Script',
    },
    {
      id: 'hinglish',
      icon: <span className="text-sm">💬</span>,
      label: 'Hinglish',
      sub: 'Roman Hindi',
    },
  ];

  const currentObj = languages.find((l) => l.id === currentLanguage) || languages[0];

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      {/* Trigger Button next to Microphone */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="px-2.5 py-1.5 rounded-full text-xs font-medium bg-neutral-200/70 dark:bg-neutral-700/80 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-300/80 dark:hover:bg-neutral-600 transition-all flex items-center gap-1.5 shadow-xs border border-neutral-300/40 dark:border-neutral-600/50"
        title="Select Response Language / भाषा चुनें"
      >
        {currentObj.icon}
        <span className="font-semibold text-[11px] sm:text-xs">{currentObj.label.split(' ')[0]}</span>
        <ChevronUp className={`w-3 h-3 text-neutral-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div className="absolute right-0 bottom-full mb-2 w-48 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="px-2 py-1 text-[10px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
            <Languages className="w-3 h-3 text-neutral-400" />
            <span>Select Language / भाषा</span>
          </div>

          <div className="space-y-0.5 mt-1">
            {languages.map((lang) => {
              const isSelected = currentLanguage === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    onSelectLanguage(lang.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 font-semibold'
                      : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700/60'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {lang.icon}
                    <div className="text-left">
                      <div className="leading-none">{lang.label}</div>
                      <div className="text-[10px] text-neutral-400 dark:text-neutral-500 font-normal mt-0.5">
                        {lang.sub}
                      </div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
