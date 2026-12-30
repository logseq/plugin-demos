import { logseq, ui } from '@logseq/libs'

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    { key: 'showCount', type: 'boolean', title: 'Show press count', default: true },
    { key: 'greeting', type: 'string', title: 'Greeting', default: 'Hello' },
  ])

  const count = logseq.state(0)
  const name = logseq.state('')
  const embedUuid = logseq.state('')
  const message = logseq.state('')
  const reset = () => { count.value = 0 }

  async function embed() {
    const block = await logseq.Editor.getCurrentBlock()
    if (!block?.uuid) {
      message.value = 'Select a block in the editor, then try again.'
      return
    }
    embedUuid.value = block.uuid
    message.value = ''
  }

  await logseq.UI.pane({ key: 'main', title: 'Hello panel' }, async () => {
    const settings = await logseq.Settings.all()
    const page = await logseq.Editor.getCurrentPage()
    const who = name.value.trim()
    return ui.scroll(ui.column({ gap: 14, padding: 16 }, [
      ui.column({ gap: 6 }, [
        ui.text({ content: who ? `${settings.greeting}, ${who}` : String(settings.greeting), size: 22, weight: 650 }),
        ui.input({ value: name, placeholder: 'Your name', onChange: ({ value }) => { name.value = value } }),
      ]),
      ui.row({ gap: 8, flexWrap: true, cross: 'center' }, [
        ui.button({ label: 'Press me', variant: 'primary', onPress: () => { count.value += 1 } }),
        ui.button({ label: 'Reset', variant: 'ghost', onPress: reset }),
        ...(settings.showCount ? [ui.text({ content: count.value === 1 ? '1 press' : `${count.value} presses`, size: 13 })] : []),
      ]),
      ui.divider(),
      ui.text({ content: page?.title || page?.name || 'No page open', weight: 600 }),
      ui.row({ gap: 8, flexWrap: true }, [
        ui.button({ label: 'Embed current block', variant: 'outline', onPress: embed }),
        ...(embedUuid.value ? [ui.button({ label: 'Remove preview', variant: 'ghost', onPress: () => {
          embedUuid.value = ''
          message.value = ''
        } })] : []),
      ]),
      ...(message.value ? [ui.text({ content: message.value, size: 13 })] : []),
      ...(embedUuid.value ? [ui.block({ uuid: embedUuid.value })] : []),
    ]))
  })

  await logseq.Commands.registerEditorCommand(
    { key: 'hello-panel-reset', label: 'Hello panel: reset counter' },
    () => { reset(); return [] }
  )
})
