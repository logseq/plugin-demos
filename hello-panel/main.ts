import { logseq } from '@logseq/libs'

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    { key: 'showCount', type: 'boolean', title: 'Show press count', default: true },
    { key: 'greeting', type: 'string', title: 'Greeting', default: 'Hello' },
  ])
  await logseq.UI.registerPanel({ key: 'main', title: 'Hello panel' })

  let count = 0
  let name = ''

  const render = async (): Promise<void> => {
    const settings = await logseq.Settings.all()
    const page = await logseq.Editor.getCurrentPage()
    const pageTitle =
      page && 'title' in page ? String(page.title ?? '') : 'no page'
    const children: unknown[] = [
      {
        type: 'text',
        content: `${String(settings.greeting)} from portable plugins`,
        weight: 600,
      },
      { type: 'text', content: `Current page: ${pageTitle}`, size: 12 },
    ]
    if (settings.showCount === true) {
      children.push({ type: 'text', content: `Pressed ${count} times`, size: 12 })
    }
    children.push({
      type: 'row',
      gap: 8,
      children: [
        {
          type: 'button',
          label: 'Press me',
          primary: true,
          onPress: async () => {
            count += 1
            await render()
          },
        },
      ],
    })
    children.push({
      type: 'text-input',
      value: name,
      placeholder: 'Type your name',
      onChange: async (args: unknown) => {
        name = String((args as { value?: unknown }).value ?? '')
        await render()
      },
    })
    if (name) {
      children.push({ type: 'text', content: `Nice to meet you, ${name}`, size: 12 })
    }
    await logseq.UI.setTree('main', { type: 'column', gap: 8, padding: 4, children })
  }

  await logseq.Commands.registerEditorCommand(
    { key: 'hello-panel-reset', label: 'Hello panel: reset counter' },
    () => {
      count = 0
      void render()
      return []
    }
  )

  await render()
})
