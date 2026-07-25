import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Video,
  Youtube,
  FileText,
  Mail,
  Upload,
  Globe,
  X,
  Check,
  ChevronRight
} from 'lucide-react';
import { SOCIAL_PRESETS } from '../data/socialPresets';
import { SocialPreset, ContentLanguage } from '../types';

interface ContentWriterPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: SocialPreset, selectedTone?: string) => void;
  onFileUpload: (files: FileList | null) => void;
  searchGrounding: boolean;
  onToggleSearchGrounding: () => void;
  contentLanguage: ContentLanguage;
  onSelectLanguage: (lang: ContentLanguage) => void;
}

export const ContentWriterPopover: React.FC<ContentWriterPopoverProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
  onFileUpload,
  searchGrounding,
  onToggleSearchGrounding,
  contentLanguage,
  onSelectLanguage
}) => {
  const [activePreset, setActivePreset] = useState<SocialPreset | null>(null);
  const [selectedTone, setSelectedTone] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case 'Facebook': return <Facebook className="w-5 h-5" />;
      case 'Instagram': return <Instagram className="w-5 h-5" />;
      case 'Linkedin': return <Linkedin className="w-5 h-5" />;
      case 'Twitter': return <Twitter className="w-5 h-5" />;
      case 'Video': return <Video className="w-5 h-5" />;
      case 'Youtube': return <Youtube className="w-5 h-5" />;
      case 'FileText': return <FileText className="w-5 h-5" />;
      case 'Mail': return <Mail className="w-5 h-5" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  const handleApplyPreset = (preset: SocialPreset, tone?: string) => {
    onSelectPreset(preset, tone || selectedTone || preset.tones[0]);
    onClose();
    setActivePreset(null);
  };

  return (
    <div
      ref={popoverRef}
      className="absolute bottom-full mb-3 left-0 w-80 sm:w-96 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-lg transition-all animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-700/80 bg-neutral-50/80 dark:bg-neutral-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm text-neutral-800 dark:text-neutral-100">
            Content Writer & Actions
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-200/50 dark:hover:bg-neutral-700"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto p-2 divide-y divide-neutral-100 dark:divide-neutral-700/50">
        {/* Output Language Selection Section */}
        <div className="pb-2.5 space-y-1.5">
          <div className="px-2 pt-1 text text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 flex items-center justify-between">
            <span>Output Language / भाषा</span>
            <span className="text-[10px] font-normal text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
              {contentLanguage === 'hindi' ? '🇮🇳 Hindi (हिंदी)' : contentLanguage === 'hinglish' ? '💬 Hinglish' : contentLanguage === 'english' ? '🇬🇧 English' : '🌐 Auto'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 px-1">
            <button
              type="button"
              onClick={() => onSelectLanguage('english')}
              className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium transition-all ${
                contentLanguage === 'english'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-700/60 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/70 dark:hover:bg-neutral-700'
              }`}
            >
              <span>🇬🇧</span>
              <span>English</span>
              {contentLanguage === 'english' && <Check className="w-3.5 h-3.5 ml-auto" />}
            </button>

            <button
              type="button"
              onClick={() => onSelectLanguage('hindi')}
              className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium transition-all ${
                contentLanguage === 'hindi'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-700/60 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/70 dark:hover:bg-neutral-700'
              }`}
            >
              <span>🇮🇳</span>
              <span>Hindi (हिंदी)</span>
              {contentLanguage === 'hindi' && <Check className="w-3.5 h-3.5 ml-auto" />}
            </button>

            <button
              type="button"
              onClick={() => onSelectLanguage('hinglish')}
              className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium transition-all ${
                contentLanguage === 'hinglish'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-700/60 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/70 dark:hover:bg-neutral-700'
              }`}
            >
              <span>💬</span>
              <span>Hinglish</span>
              {contentLanguage === 'hinglish' && <Check className="w-3.5 h-3.5 ml-auto" />}
            </button>

            <button
              type="button"
              onClick={() => onSelectLanguage('auto')}
              className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium transition-all ${
                contentLanguage === 'auto'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-700/60 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/70 dark:hover:bg-neutral-700'
              }`}
            >
              <span>🌐</span>
              <span>Auto</span>
              {contentLanguage === 'auto' && <Check className="w-3.5 h-3.5 ml-auto" />}
            </button>
          </div>
        </div>

        {/* Quick Tools */}
        <div className="py-2 space-y-1">
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              onFileUpload(e.target.files);
              onClose();
            }}
            multiple
            className="hidden"
            accept="image/*,.pdf,.txt,.doc,.docx,.csv,.md,.js,.ts"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-between p-2.5 rounded-xl text-left text-sm text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300">
                <Upload className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium">Upload File or Image</div>
                <div className="text-xs text-neutral-400 dark:text-neutral-500">Analyze images, PDFs, text files</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400" />
          </button>

          <button
            onClick={onToggleSearchGrounding}
            className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-sm transition-colors ${
              searchGrounding
                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700/70'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${searchGrounding ? 'bg-blue-600 text-white' : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'}`}>
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium">Web Search Grounding</div>
                <div className="text-xs text-neutral-400 dark:text-neutral-500">Fetch live web facts & info</div>
              </div>
            </div>
            {searchGrounding ? (
              <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-medium">ON</span>
            ) : (
              <span className="text-xs text-neutral-400">OFF</span>
            )}
          </button>
        </div>

        {/* Social Media Content Writers Section */}
        <div className="pt-2 space-y-1">
          <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Social Media & Content Writers
          </div>

          {SOCIAL_PRESETS.map((preset) => {
            const isSelected = activePreset?.id === preset.id;
            return (
              <div key={preset.id} className="rounded-xl overflow-hidden">
                <button
                  onClick={() => {
                    if (isSelected) {
                      setActivePreset(null);
                    } else {
                      setActivePreset(preset);
                      setSelectedTone(preset.tones[0]);
                    }
                  }}
                  className={`w-full flex items-center justify-between p-2.5 text-left text-sm transition-colors ${
                    isSelected
                      ? 'bg-neutral-100 dark:bg-neutral-700'
                      : 'hover:bg-neutral-100/80 dark:hover:bg-neutral-700/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${preset.color} shrink-0`}>
                      {getPresetIcon(preset.iconName)}
                    </div>
                    <div>
                      <div className="font-medium text-neutral-800 dark:text-neutral-100">
                        {preset.title}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-1">
                        {preset.subtitle}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-neutral-400 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                </button>

                {/* Tone picker expanded sub-panel */}
                {isSelected && (
                  <div className="p-3 bg-neutral-50 dark:bg-neutral-900/50 border-t border-neutral-100 dark:border-neutral-700/50 space-y-2">
                    <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                      Select Writing Tone:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {preset.tones.map((tone) => (
                        <button
                          key={tone}
                          onClick={() => setSelectedTone(tone)}
                          className={`px-2.5 py-1 text-xs rounded-lg transition-all ${
                            selectedTone === tone
                              ? 'bg-blue-600 text-white font-medium shadow-sm'
                              : 'bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300'
                          }`}
                        >
                          {tone}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => handleApplyPreset(preset, selectedTone)}
                      className="w-full mt-2 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Use {preset.title}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
