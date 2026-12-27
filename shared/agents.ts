export type Session = { id: string; title: string; subtitle?: string; updatedAt?: number; status?: string }
export type Entry = {
  id: string
  role: 'user' | 'assistant' | 'terminal' | 'tool' | 'system'
  text: string
}

export interface Provider {
  listSessions(): Promise<Session[]>
  subscribe(id: string, update: (entries: Entry[]) => void, fail: (error: Error) => void): () => void
  send(id: string, text: string): Promise<void>
  interrupt(id: string): Promise<void>
  close(): void
}

export interface Registration {
  id: string
  name: string
  kind: 'terminal' | 'chat'
  connect(input: string): Promise<Provider>
}

export class Agents {
  private readonly providers = new Map<string, Registration>()

  registerProvider(provider: Registration) {
    if (!provider.id || this.providers.has(provider.id)) throw new Error('Duplicate or missing provider ID')
    this.providers.set(provider.id, provider)
    return () => {
      this.providers.delete(provider.id)
    }
  }

  list() {
    return [...this.providers.values()]
  }
}
