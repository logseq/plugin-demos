import { registerClient } from '../shared/client'
import { connect as rex } from '../rex-logseq/provider'
import { connect as pi } from '../pi-roam-logseq/provider'

registerClient('Agents', [
  { id: 'rex', name: 'Rex', kind: 'terminal', connect: rex },
  { id: 'pi-roam', name: 'Pi Roam', kind: 'chat', connect: pi },
])
