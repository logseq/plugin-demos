import { logseq } from '@logseq/libs'
import type { Screen, Target } from './transport'

export const identity = (t: Target) => t.address + '/' + t.created

export type Message = { sent: boolean; text: string; time: string }

function stamp() {
  const now = new Date()
  return [now.getHours(), now.getMinutes()].map(n => String(n).padStart(2, '0')).join(':')
}

// Core publishes a screen, not a transcript. Keep the latest screen for a
// turn, dropping only the unchanged prefix and one exact terminal echo.
export class Chat {
  readonly draft = logseq.state('')
  readonly messages = logseq.state<Message[]>([])
  sentCount = 0
  private previous = ''
  private baseline = ''
  private echo = ''

  sent(text: string) {
    this.sentCount++
    this.baseline = this.previous
    this.echo = text
    this.messages.value = [...this.messages.value.slice(-18), { sent: true, text, time: stamp() }]
    if (this.draft.value === text) this.draft.value = ''
  }

  update(screen: Screen) {
    if (screen.text === this.previous) return
    this.previous = screen.text
    let text = screen.text
    if (this.baseline && text.startsWith(this.baseline + '\n'))
      text = text.slice(this.baseline.length + 1)
    if (this.echo && (text === this.echo || text.startsWith(this.echo + '\n')))
      text = text.slice(this.echo.length + 1)
    const history = this.messages.value
    const last = history.at(-1)
    const past = last?.sent === false ? history.slice(0, -1) : history
    this.messages.value = text ? [...past, { sent: false, text, time: stamp() }] : past
  }
}
