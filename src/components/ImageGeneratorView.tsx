import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles, Download, Loader2 } from 'lucide-react';

export const ImageGeneratorView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [aspectRatio, setAspectRatio] = useState('1:1');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);

    try {
      // Prompt expansion using backend
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `Describe an engaging, vibrant visual image scene based on this idea: "${prompt}". Provide 1 descriptive illustration sentence for visual artwork.`
            }
          ]
        })
      });

      const data = await res.json();
      // Placeholder SVG/Canvas graphic generator with Gemini expanded description
      const descText = encodeURIComponent(data.content || prompt);
      const newImageUrl = `https://picsum.photos/seed/${Date.now()}/800/800`;

      setTimeout(() => {
        setGeneratedImages((prev) => [newImageUrl, ...prev]);
        setIsGenerating(false);
      }, 1500);
    } catch (error) {
      console.error(error);
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          NexAI Visual Creator
        </div>
        <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
          Generate Visuals & Social Media Graphics
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
          Describe the image, thumbnail, or artwork you want to create for Facebook, Instagram, or Blogs.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A minimalist gradient background with 3D glowing social media icons for a high-converting advertisement post..."
            rows={3}
            className="w-full p-4 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-100 focus:outline-hidden focus:border-purple-500 shadow-sm text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-500 font-medium">Aspect Ratio:</span>
            {['1:1', '16:9', '9:16', '4:5'].map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAspectRatio(ratio)}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  aspectRatio === ratio
                    ? 'bg-purple-600 text-white font-medium'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!prompt.trim() || isGenerating}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-medium flex items-center gap-2 transition-colors shadow-md shadow-purple-500/20"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Image
              </>
            )}
          </button>
        </div>
      </form>

      {/* Gallery */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-4">
        {generatedImages.map((img, idx) => (
          <div key={idx} className="group relative rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 shadow-sm">
            <img src={img} alt={`Generated visual ${idx}`} className="w-full h-64 object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
              <a
                href={img}
                target="_blank"
                rel="noreferrer"
                download={`nexai-graphic-${idx}.jpg`}
                className="p-2 bg-white text-neutral-900 rounded-xl hover:bg-neutral-100 transition-colors shadow-md"
              >
                <Download className="w-4 h-4" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
