import { createQuickjsConfig } from '../shared/vite.quickjs.config.mjs'

process.env.LOGSEQ_LIBS ||= '../../logseq/libs'
export default createQuickjsConfig({ entry: 'main.ts' })
