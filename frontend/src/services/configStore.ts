// ─── localStorage Config Store (Ollama) ───────────────────────────────────
// No backend required. All configs are persisted in the browser.

const STORAGE_KEY = 'ce_llm_configs'

export type LLMProvider = 'ollama'

export interface LLMConfig {
  id: string
  name: string
  provider: LLMProvider
  apiUrl: string
  apiKey?: string
  model: string
  testStatus: 'untested' | 'connected' | 'failed'
  createdAt: string
  lastTestedAt?: string
  testError?: string
}

interface LLMConfigInput {
  name: string
  provider: LLMProvider
  apiUrl: string
  apiKey?: string
  model: string
}

function generateId(): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID()
  }

  return (
    Date.now().toString() +
    '-' +
    Math.random().toString(36).substring(2, 11)
  )
}

function readAll(): LLMConfig[] {
  try {
    const storedValue = localStorage.getItem(STORAGE_KEY)

    if (!storedValue) {
      return []
    }

    const configs = JSON.parse(storedValue) as LLMConfig[]

    return configs.map(config => ({
      ...config,
      provider: config.provider || 'ollama',
    }))
  } catch (error) {
    console.error(
      'Failed to read LLM configurations from localStorage:',
      error,
    )

    return []
  }
}

function writeAll(configs: LLMConfig[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(configs))
  } catch (error) {
    console.error(
      'Failed to save LLM configurations to localStorage:',
      error,
    )

    throw error
  }
}

export const DEFAULT_OLLAMA_NAME = 'Ollama'
export const DEFAULT_OLLAMA_URL = 'http://eaidev01vm:11434'
export const DEFAULT_OLLAMA_MODEL = 'qwen2.5-coder:7b'

export const configStore = {
  getAll(): LLMConfig[] {
    return readAll()
  },

  save(data: LLMConfigInput): LLMConfig {
    const newConfig: LLMConfig = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      testStatus: 'untested',
    }

    const configs = readAll()

    configs.push(newConfig)
    writeAll(configs)

    return newConfig
  },

  update(id: string, data: LLMConfigInput): boolean {
    const configs = readAll()

    const index = configs.findIndex(config => config.id === id)

    if (index === -1) {
      return false
    }

    configs[index] = {
      ...configs[index],
      ...data,
    }

    writeAll(configs)

    return true
  },

  delete(id: string): void {
    const configs = readAll().filter(config => config.id !== id)

    writeAll(configs)
  },

  setStatus(
    id: string,
    status: 'untested' | 'connected' | 'failed',
    error?: string,
  ): void {
    const configs = readAll()

    const index = configs.findIndex(config => config.id === id)

    if (index === -1) {
      return
    }

    configs[index] = {
      ...configs[index],
      testStatus: status,
      lastTestedAt: new Date().toISOString(),
      testError: error,
    }

    writeAll(configs)
  },
}