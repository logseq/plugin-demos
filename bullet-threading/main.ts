/* Bullet threading port — visual parity with pengx17/logseq-plugin-bullet-threading.
   The original injects CSS fetched from a CDN; here the host outliner renders
   threading natively and the plugin only supplies configuration. Settings keys
   match the original so user settings carry over. */

import { logseq } from '@logseq/libs'

const apply = async () => {
  const settings = (await logseq.Settings.all()) as Record<string, unknown>
  const width = typeof settings.width === 'number' ? Math.max(1, Math.min(8, Math.round(settings.width))) : 2
  const useCustom = settings.customColor === true
  const color = useCustom && typeof settings.color === 'string'
    ? settings.color.trim() || undefined
    : undefined
  await logseq.Editor.setBulletThreading({ enabled: settings.enabled !== false, width, color })
}

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: 'enabled',
      type: 'boolean',
      title: 'Highlight the path to the focused block',
      default: true,
    },
    {
      key: 'width',
      type: 'number',
      title: 'Threading line width',
      description: 'Choose a width between 1 and 8 pixels.',
      default: 2,
    },
    {
      key: 'customColor',
      type: 'boolean',
      title: 'Custom active color',
      description: 'Override the active thread color',
      default: false,
    },
    {
      key: 'color',
      type: 'string',
      title: 'Active thread color',
      description: 'Enter a CSS color such as #3b82f6. Leave blank to use the theme color.',
      default: '#3b82f6',
    },
  ])
  await apply()
  await logseq.App.onSettingsChanged(apply)
})
