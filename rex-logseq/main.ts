import { registerClient } from '../shared/client'
import { connect as rex } from '../rex-logseq/provider'

registerClient('Rex', [{ id: 'rex', name: 'Rex', kind: 'terminal', connect: rex }])
