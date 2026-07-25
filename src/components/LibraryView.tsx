import React from 'react';
import { SOCIAL_PRESETS } from '../data/socialPresets';
import { SocialPreset } from '../types';
import { Sparkles, Facebook, Instagram, Linkedin, Twitter, Video, Youtube, FileText, Mail } from 'lucide-react';

interface LibraryViewProps {
  onSelectPreset: (preset: SocialPreset) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({ onSelectPreset }) => {
  const getIcon = (iconName: string) => {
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

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
          Content Writer Library & Templates
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Select a social media platform or content type to start generating high-converting copy in English or Hindi (हिंदी).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SOCIAL_PRESETS.map((preset) => (
          <div
            key={preset.id}
            onClick={() => onSelectPreset(preset)}
            className="p-5 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700/80 hover:border-blue-500 dark:hover:border-blue-500 transition-all cursor-pointer shadow-xs hover:shadow-md space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className={`p-2.5 rounded-xl ${preset.color}`}>
                {getIcon(preset.iconName)}
              </div>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                Use Writer &rarr;
              </span>
            </div>

            <div>
              <h3 className="font-semibold text-base text-neutral-800 dark:text-neutral-100">
                {preset.title}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                {preset.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-1 pt-1">
              {preset.tones.slice(0, 3).map((tone) => (
                <span
                  key={tone}
                  className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-700 text-[11px] text-neutral-600 dark:text-neutral-300"
                >
                  {tone}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
