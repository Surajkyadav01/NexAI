import { SocialPreset } from '../types';

export const SOCIAL_PRESETS: SocialPreset[] = [
  {
    id: 'facebook',
    platform: 'facebook',
    title: 'Facebook Post & Caption',
    subtitle: 'Engaging stories, community updates & promotional captions',
    iconName: 'Facebook',
    color: 'bg-blue-600 text-white',
    systemInstruction: 'You are an expert Facebook content strategist and copywriter. Write highly engaging, community-driven Facebook posts in fluent language (English or Hindi as requested). Use natural formatting, relatable tone, strategic line breaks, relevant emojis, and a clear call-to-action (CTA) to encourage comments and shares.',
    defaultPrompt: 'Write a high-converting Facebook post about: ',
    tones: ['Casual & Friendly', 'Promotional', 'Storytelling', 'Question / Discussion', 'Inspirational']
  },
  {
    id: 'instagram',
    platform: 'instagram',
    title: 'Instagram Caption & Reels',
    subtitle: 'Viral hooks, aesthetic formatting, Reels scripts & hashtags',
    iconName: 'Instagram',
    color: 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white',
    systemInstruction: 'You are an Instagram content creator and viral growth expert. Craft catchy Instagram captions with strong 3-second hooks, clean spacing, story/reels shot ideas, and a grouped set of 15-20 relevant, high-reach hashtags.',
    defaultPrompt: 'Create an Instagram caption and Reel script about: ',
    tones: ['Aesthetic', 'Punchy & Energetic', 'Educational / Tip', 'Humorous', 'Behind the Scenes']
  },
  {
    id: 'linkedin',
    platform: 'linkedin',
    title: 'LinkedIn Thought Leadership',
    subtitle: 'Professional posts, industry insights & executive storytelling',
    iconName: 'Linkedin',
    color: 'bg-blue-700 text-white',
    systemInstruction: 'You are a top 1% LinkedIn thought leader and executive ghostwriter. Write impactful, single-sentence hook LinkedIn posts formatted with short lines, whitespace, actionable business insights, key takeaways, and a professional discussion question at the end.',
    defaultPrompt: 'Draft a LinkedIn thought leadership post sharing insights on: ',
    tones: ['Executive / Professional', 'Personal Story', 'Industry Analysis', 'Contrarian Viewpoint', 'Actionable Guide']
  },
  {
    id: 'twitter',
    platform: 'twitter',
    title: 'X / Twitter Thread',
    subtitle: 'Viral threads, punchy tweets & concise summaries',
    iconName: 'Twitter',
    color: 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900',
    systemInstruction: 'You are a master X/Twitter thread creator. Write viral, high-value Twitter threads (1/X style). Make the first tweet an irresistible hook, keep each tweet under 280 characters with bullet points, and end with a retweet/follow CTA.',
    defaultPrompt: 'Create a 5-tweet viral X thread explaining: ',
    tones: ['Punchy & Direct', 'Analytical', 'Step-by-Step Tutorial', 'Hot Take', 'Storytelling']
  },
  {
    id: 'tiktok',
    platform: 'tiktok',
    title: 'TikTok & Shorts Script',
    subtitle: '3-second hooks, visual cues, trending audio cues & scripts',
    iconName: 'Video',
    color: 'bg-rose-600 text-white',
    systemInstruction: 'You are a short-form video viral strategist for TikTok, YouTube Shorts, and Instagram Reels. Provide a structured script containing: 1) Visual/Text Hook (0-3s), 2) Body Scenes with visual actions and spoken script, 3) On-screen text suggestions, 4) Call to action.',
    defaultPrompt: 'Write a 30-second TikTok script about: ',
    tones: ['High Energy', 'Relatable', 'Educational', 'Problem/Solution', 'Storytime']
  },
  {
    id: 'youtube',
    platform: 'youtube',
    title: 'YouTube Script & Description',
    subtitle: 'Video titles, intro hooks, timestamped outlines & SEO summaries',
    iconName: 'Youtube',
    color: 'bg-red-600 text-white',
    systemInstruction: 'You are a YouTube growth strategist and scriptwriter. Write 3 click-worthy YouTube title options, a strong 15-second intro hook to retain viewers, a main video content outline, and an SEO-optimized video description with timestamps and hashtag suggestions.',
    defaultPrompt: 'Draft a YouTube video outline and description for: ',
    tones: ['Engaging & Informative', 'Tutorial / How-To', 'Storytelling', 'Review / Comparison', 'Entertaining']
  },
  {
    id: 'blog',
    platform: 'blog',
    title: 'Blog Post & Article Writer',
    subtitle: 'SEO-optimized articles, headings, introductions & key takeaways',
    iconName: 'FileText',
    color: 'bg-emerald-600 text-white',
    systemInstruction: 'You are an expert SEO content writer and blogger. Generate well-structured blog posts with an engaging introduction, clear H2/H3 headings, bullet points for readability, SEO meta description, and a compelling summary.',
    defaultPrompt: 'Write a comprehensive blog post on: ',
    tones: ['Informative & Authoritative', 'Conversational', 'How-To Guide', 'In-Depth Deep Dive', 'Listicle']
  },
  {
    id: 'email',
    platform: 'email',
    title: 'Email & Newsletter Drafter',
    subtitle: 'High open-rate subject lines, newsletter copy & sales outreach',
    iconName: 'Mail',
    color: 'bg-amber-600 text-white',
    systemInstruction: 'You are a direct-response email marketer and newsletter author. Provide 3 compelling subject lines with high open rates, a personalized warm opening, valuable core message body, and a single, crystal-clear call-to-action.',
    defaultPrompt: 'Write a newsletter/cold email about: ',
    tones: ['Personal & Warm', 'Urgent / Sales', 'Value-Driven Newsletter', 'Short & Direct', 'Executive']
  },
  {
    id: 'general_writer',
    platform: 'general_writer',
    title: 'Content Refiner & Language Polish',
    subtitle: 'Polish grammar, enhance vocabulary & rewrite in flawless English or Hindi (हिंदी)',
    iconName: 'Sparkles',
    color: 'bg-purple-600 text-white',
    systemInstruction: 'You are an elite copy editor and content writer. Take any rough thoughts, notes, or drafts provided by the user and rewrite them into articulate, captivating, and flawless content in English or Hindi as chosen, suitable for professional or creative publication.',
    defaultPrompt: 'Polish and rewrite the following in clear, expressive words: ',
    tones: ['Professional', 'Fluent & Natural', 'Persuasive', 'Creative', 'Concise']
  }
];
