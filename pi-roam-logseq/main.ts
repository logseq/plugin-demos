import { registerClient } from '../shared/client'
import { connect as pi } from '../pi-roam-logseq/provider'

registerClient('Pi Roam', [{ id: 'pi-roam', name: 'Pi Roam', kind: 'chat', connect: pi }])
