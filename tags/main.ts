import { logseq, ui } from '@logseq/libs'

/* Portable port of gidongkwon/logseq-plugin-tags (db graphs only).
   Parity scope: searchable tag list with usage counts, four sort
   orders persisted in settings, click navigates to the tag page, live
   refresh on graph changes. The original floats a panel below the
   toolbar on the right; the portable form is a popup surface anchored
   to the toolbar button — same content, host chrome owns positioning.
   The toolbar entry mirrors the original's literal '#' text glyph at
   20px inside the system chrome button. The popup keeps the host's
   default anchored placement below the toolbar button, the portable
   approximation of the original's fixed top-right floating panel. */

type SortType = 'name-asc' | 'name-desc' | 'count-asc' | 'count-desc'

const SORT_LABELS: Array<{ value: SortType; label: string }> = [
  { value: 'name-asc', label: 'A→Z' },
  { value: 'name-desc', label: 'Z→A' },
  { value: 'count-desc', label: 'Most used' },
  { value: 'count-asc', label: 'Least used' },
]

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: 'sortType',
      type: 'enum',
      title: 'Sort order',
      default: 'name-asc',
      choices: ['name-asc', 'name-desc', 'count-asc', 'count-desc'],
    },
  ])

  const tags = logseq.state<Array<{ name: string; count: number }>>([])
  const filter = logseq.state('')
  const sortType = logseq.state<SortType>('name-asc')
  const error = logseq.state('')

  async function reloadSettings(): Promise<void> {
    const settings = (await logseq.Settings.all()) as Record<string, unknown>
    const saved = String(settings.sortType ?? 'name-asc')
    sortType.value = (SORT_LABELS.some((s) => s.value === saved) ? saved : 'name-asc') as SortType
  }

  async function refresh(): Promise<void> {
    try {
      /* count-distinct: the original's `:with ?b` per-block counting is
         invalid Datalog (the variable already appears in :find), and a
         block carries a tag at most once, so distinct counting is the
         faithful semantics */
      const rows = (await logseq.DB.q(
        `[:find ?t (count-distinct ?b)
          :where
          [?b :block/tags ?tag]
          [?tag :block/title ?t]]`
      )) as unknown
      const result: Array<{ name: string; count: number }> = []
      if (Array.isArray(rows)) {
        for (const row of rows) {
          if (Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'number') {
            result.push({ name: row[0], count: row[1] })
          }
        }
      }
      tags.value = result
      error.value = ''
    } catch {
      error.value = 'query failed'
    }
  }

  function sortedTags(): Array<{ name: string; count: number }> {
    const needle = filter.value.toLowerCase()
    const filtered = tags.value.filter((t) => t.name.toLowerCase().includes(needle))
    const sorted = [...filtered]
    switch (sortType.value) {
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'name-desc':
        sorted.sort((a, b) => b.name.localeCompare(a.name))
        break
      case 'count-desc':
        sorted.sort((a, b) => b.count - a.count)
        break
      case 'count-asc':
        sorted.sort((a, b) => a.count - b.count)
        break
    }
    return sorted
  }

  await logseq.App.registerToolbarItem({ key: 'tags', label: 'Tags', text: '#' }, () => {
    void refresh()
  })

  await logseq.UI.popup({ key: 'main', title: 'Tags' }, () => {
    if (error.value) return ui.text({ content: error.value, size: 12 })

    const visible = sortedTags()
    return ui.column({ gap: 6 }, [
      ui.input({
        value: filter,
        placeholder: 'Search tags',
        onChange: (args) => {
          filter.value = String((args as { value?: unknown }).value ?? '')
        },
      }),
      ui.row({ gap: 4 },
        SORT_LABELS.map((option) =>
          ui.button({
            label: option.label,
            variant: sortType.value === option.value ? 'primary' : 'default',
            onPress: () => {
              sortType.value = option.value
              void logseq.Settings.set('sortType', option.value)
            },
          })
        )
      ),
      visible.length === 0
        ? ui.text({ content: filter.value ? 'No matching tags' : 'No tags found', size: 12 })
        : ui.scroll(
            ui.column({ gap: 2 },
              visible.slice(0, 200).map((tag) =>
                ui.button({
                  label: `#${tag.name}  ${tag.count}`,
                  onPress: () => {
                    void logseq.App.navigate({ kind: 'page', title: tag.name })
                  },
                })
              )
            )
          ),
    ])
  })

  await reloadSettings()
  await refresh()

  /* live parity behaviors: re-count when the graph changes, re-read
     sort preference when settings are written */
  await logseq.App.onGraphChanged(() => {
    void refresh()
  })
  await logseq.App.onSettingsChanged(() => {
    void reloadSettings()
  })

  await logseq.Commands.registerEditorCommand(
    { key: 'tags-refresh', label: 'Tags: refresh' },
    () => {
      void refresh()
      return []
    }
  )
})
