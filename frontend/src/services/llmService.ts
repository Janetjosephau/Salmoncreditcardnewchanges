// ─── LLM API Service (Ollama) ───────────────────────────────────────────────
// Supports local Ollama API calls.

import { LLMConfig } from './configStore'

// ── Ollama ────────────────────────────────────────────────────────────────────

export interface OllamaConfig {
  apiUrl: string  // e.g. http://localhost:11434
  model: string
}

/**
 * Test that Ollama is reachable by listing available models.
 */
export async function testOllamaConnection(apiUrl: string): Promise<string[]> {
  const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/tags`, {
    method: 'GET',
    headers: { 
      'Content-Type': 'application/json'
    },
  })
  if (!res.ok) throw new Error(`Ollama responded with HTTP ${res.status}`)
  const data = await res.json()
  return (data.models || []).map((m: any) => m.name as string)
}

/**
 * Send a prompt to Ollama and return the response text.
 */
export async function generateWithOllama(config: OllamaConfig, prompt: string): Promise<string> {
  const base = config.apiUrl.replace(/\/$/, '')
  const res = await fetch(`${base}/api/generate`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.model,
      prompt,
      stream: false,
    }),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Ollama error (${res.status}): ${errText}`)
  }
  const data = await res.json()
  return data.response as string
}

// ── Unified generate function ─────────────────────────────────────────────────

/**
 * Generate text using the configured provider.
 */
export async function generateWithLLM(config: LLMConfig, prompt: string): Promise<string> {
  return generateWithOllama({ apiUrl: config.apiUrl, model: config.model }, prompt)
}
