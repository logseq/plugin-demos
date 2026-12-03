import { logseq, ui } from '@logseq/libs'

/* Portable port of gidongkwon/logseq-plugin-tags (db graphs only):
   a panel listing all tags with usage counts, click navigates to the
   tag page. Sizing stays textual — the vocabulary has no font scaling
   per usage yet, so count badges carry the weight information. */

void logseq.ready(async () => {
  const tags = logseq.state<Array<{ name: string; count: number }>>([])
  const error = logseq.state('')

  async function refresh(): Promise<void> {
    try {
      const rows = (await logseq.DB.q(
        `[:find ?t (count ?b)
          :where
          [?b :block/tags ?tag]
          [?tag :block/title ?t]
          :with ?b]`
      )) as unknown
      const result: Array<{ name: string; count: number }> = []
      if (Array.isArray(rows)) {
        for (const row of rows) {
          if (Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'number') {
            result.push({ name: row[0], count: row[1] })
          }
        }
      }
      result.sort((a, b) => b.count - a.count)
      tags.value = result
      error.value = ''
    } catch {
      error.value = 'query failed'
    }
  }

  await logseq.UI.panel({ key: 'main', title: 'Tags' }, () => {
    if (error.value) return ui.text({ content: error.value, size: 12 })
    if (tags.value.length === 0) return ui.text({ content: 'No tags found', size: 12 })
    return ui.scroll(
      ui.column({ gap: 2 },
        tags.value.slice(0, 200).map((tag) =>
          ui.button({
            label: `#${tag.name}  ${tag.count}`,
            onPress: () => {
              void logseq.App.navigate({ kind: 'page', title: tag.name })
            },
          })
        )
      )
    )
  })

  await refresh()

  await logseq.Commands.registerEditorCommand(
    { key: 'tags-refresh', label: 'Tags: refresh' },
    () => {
      void refresh()
      return []
    }
  )
})
