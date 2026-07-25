import React, { useState } from 'react';
import { Code2, Play, Copy, Check, Terminal, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export const CodexView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [language, setLanguage] = useState('TypeScript');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setResult('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: `You are NexAI Codex, an elite software engineer. Write high-quality, clean, production-ready ${language} code for the user request with detailed explanatory comments and unit tests.`,
          messages: [
            {
              role: 'user',
              content: `Write ${language} code for: ${prompt}`
            }
          ]
        })
      });

      const data = await res.json();
      setResult(data.content || 'Failed to generate code.');
    } catch (err) {
      console.error(err);
      setResult('An error occurred while communicating with the backend server.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-rose-500 text-white rounded-2xl shadow-md shadow-rose-500/20">
          <Code2 className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
            NexAI Codex Assistant
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Write algorithms, refactor code, fix bugs, and draft full components.
          </p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Target Language:</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-800 dark:text-neutral-100 focus:outline-hidden"
          >
            {['TypeScript', 'JavaScript', 'Python', 'React / JSX', 'HTML & CSS', 'SQL', 'Rust', 'Go'].map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the function, class, component, or algorithm you need..."
          rows={4}
          className="w-full p-4 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-100 text-sm focus:outline-hidden focus:border-rose-500 font-mono shadow-sm"
        />

        <button
          type="submit"
          disabled={!prompt.trim() || isGenerating}
          className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          {isGenerating ? (
            <>Generating Code...</>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Generate {language} Code
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-100 space-y-3">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>{language} Output</span>
            </div>
            <button
              onClick={handleCopy}
              className="p-1.5 hover:bg-neutral-800 text-neutral-400 hover:text-neutral-100 rounded-lg text-xs flex items-center gap-1"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          <div className="prose prose-invert max-w-none text-sm font-mono overflow-x-auto">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};
