/**
 * Shared first-run lists for the shortcut grid and the AI speed dial.
 * Kept in one module so the grid, the dock and the settings panel agree.
 */

export const DEFAULT_SHORTCUTS = [
  { title: 'YouTube', url: 'youtube.com' },
  { title: 'Gmail', url: 'mail.google.com' },
  { title: 'GitHub', url: 'github.com' },
  { title: 'Wikipedia', url: 'wikipedia.org' },
  { title: 'MDN', url: 'developer.mozilla.org' },
]

export const DEFAULT_AI_TOOLS = [
  { title: 'ChatGPT', url: 'chat.openai.com' },
  { title: 'Claude', url: 'claude.ai' },
  { title: 'Gemini', url: 'gemini.google.com' },
  { title: 'DeepSeek', url: 'chat.deepseek.com' },
  { title: 'Perplexity', url: 'perplexity.ai' },
]
