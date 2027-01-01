/**
 * Bring Your Own Key (BYOK) — Client-Side Free LLM Connector.
 * Stores API keys strictly in the user's own browser localStorage.
 * Keys are NEVER sent to HANGOVA backend servers.
 */
const KEY = 'hangova.byok.llm'

export const LLM_PROVIDERS = [
  {
    id: 'builtin',
    name: 'HANGOVA Built-in',
    freeNote: 'Default — no key required',
    endpoint: '',
    defaultModel: 'hangova-engine',
    keyUrl: '',
    placeholder: '',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    freeNote: 'Free tier via Google AI Studio',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
    defaultModel: 'gemini-2.5-flash',
    keyUrl: 'https://aistudio.google.com/apikey',
    placeholder: 'AIza... or AQ...',
  },
  {
    id: 'groq',
    name: 'Groq (Llama)',
    freeNote: 'Ultra-fast free API tier',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    keyUrl: 'https://console.groq.com/keys',
    placeholder: 'gsk_...',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    freeNote: 'Access free :free models',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
    keyUrl: 'https://openrouter.ai/keys',
    placeholder: 'sk-or-v1-...',
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    freeNote: 'Free experiment tier',
    endpoint: 'https://api.mistral.ai/v1/chat/completions',
    defaultModel: 'mistral-small-latest',
    keyUrl: 'https://console.mistral.ai/api-keys',
    placeholder: 'Enter Mistral key',
  },
  {
    id: 'custom',
    name: 'Custom / Ollama',
    freeNote: 'Any OpenAI-compatible URL',
    endpoint: 'http://localhost:11434/v1/chat/completions',
    defaultModel: 'llama3.2',
    keyUrl: '',
    placeholder: 'Optional bearer token (blank for local Ollama)',
  },
]

const DEFAULT_CFG = {
  provider: 'builtin',
  apiKey: '',
  model: 'hangova-engine',
  customEndpoint: 'http://localhost:11434/v1/chat/completions',
}

export function loadByok() {
  try {
    return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return DEFAULT_CFG
  }
}

export function saveByok(cfg) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cfg))
    window.dispatchEvent(new Event('hangova-byok-changed'))
  } catch {}
}

export function clearByok() {
  try {
    localStorage.removeItem(KEY)
    window.dispatchEvent(new Event('hangova-byok-changed'))
  } catch {}
}

export async function callByokPrompt(cfg, promptText) {
  const provider = LLM_PROVIDERS.find((p) => p.id === cfg.provider)
  if (!provider || provider.id === 'builtin') {
    throw new Error('Select an external LLM provider and enter your own API key first.')
  }

  if (provider.id === 'gemini') {
    if (!cfg.apiKey?.trim()) throw new Error('Enter your Google Gemini API key.')
    const model = (cfg.model || provider.defaultModel).trim()
    const url = `${provider.endpoint}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey.trim())}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`)
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response text returned.'
  }

  const endpoint = provider.id === 'custom' ? (cfg.customEndpoint || provider.endpoint).trim() : provider.endpoint
  const headers = { 'Content-Type': 'application/json' }
  if (cfg.apiKey?.trim()) headers.Authorization = `Bearer ${cfg.apiKey.trim()}`
  if (provider.id === 'openrouter') headers['X-Title'] = 'HANGOVA'

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: (cfg.model || provider.defaultModel).trim(),
      messages: [{ role: 'user', content: promptText }],
      temperature: 0.5,
      max_tokens: 700,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error?.message || `LLM HTTP ${res.status}`)
  return data?.choices?.[0]?.message?.content || 'No response text returned.'
}
