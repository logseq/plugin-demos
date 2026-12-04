import { logseq, ui } from '@logseq/libs'

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    { key: 'showCount', type: 'boolean', title: 'Show press count', default: true },
    { key: 'greeting', type: 'string', title: 'Greeting', default: 'Hello' },
  ])

  const count = logseq.state(0)
  const name = logseq.state('')

  const embedUuid = logseq.state('')

  await logseq.UI.panel({ key: 'main', title: 'Hello panel' }, async () => {
    const settings = await logseq.Settings.all()
    const page = await logseq.Editor.getCurrentPage()
    const pageTitle = page && 'title' in page ? String(page.title ?? '') : 'no page'

    const children = [
      ui.text({ content: `${String(settings.greeting)} from portable plugins`, weight: 600 }),
      ui.text({ content: `Current page: ${pageTitle}`, size: 12 }),
    ]
    children.push(
      ui.text({
        content: settings.showCount === true ? `Pressed ${count.value} times` : '',
        size: 12,
      })
    )
    children.push(
      ui.row({ gap: 8 }, [
        ui.button({
          label: 'Press me',
          variant: "primary",
          onPress: () => {
            count.value += 1
          },
        }),
      ])
    )
    children.push(
      ui.input({
        value: name,
        placeholder: 'Type your name',
        onChange: (args) => {
          name.value = String((args as { value?: unknown }).value ?? '')
        },
      })
    )
    // Always render conditional nodes and toggle their content instead
    // of adding/removing them: a shape change remounts the panel and any
    // focused input loses focus. Stable shapes reconcile in place.
    children.push(
      ui.text({ content: name.value ? `Nice to meet you, ${name.value}` : '', size: 12 })
    )
    children.push(
      ui.button({
        label: 'Embed current block below',
        onPress: async () => {
          const block = await logseq.Editor.getCurrentBlock()
          if (block && 'uuid' in block) embedUuid.value = String(block.uuid)
        },
      })
    )
    if (embedUuid.value)
      children.push(ui.block({ uuid: embedUuid.value }))
    return ui.column({ gap: 8, padding: 4 }, children)
  })

  await logseq.Commands.registerEditorCommand(
    { key: 'hello-panel-reset', label: 'Hello panel: reset counter' },
    () => {
      count.value = 0
      return []
    }
  )
})
