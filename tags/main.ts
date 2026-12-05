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
  /* expansion state: the original expands a row in place to reveal the
     tag's usage entries — inline block references with their containing
     page — instead of navigating away */
  const expandedTag = logseq.state('')
  const usages = logseq.state<Array<{ text: string; page: string; uuid: string }>>([])
  const usagesFor = logseq.state('')

  async function loadUsages(tag: string): Promise<void> {
    try {
      const rows = (await logseq.DB.q(
        `[:find ?bt ?pt ?buuid ?tuuid
          :in $ ?tname
          :where
          [?tag :block/title ?tname]
          [?tag :block/uuid ?tuuid]
          [?b :block/tags ?tag]
          [?b :block/title ?bt]
          [?b :block/page ?p]
          [?p :block/title ?pt]
          [?b :block/uuid ?buuid]]`,
        tag
      )) as unknown
      const entries: Array<{ text: string; page: string; uuid: string }> = []
      if (Array.isArray(rows)) {
        for (const row of rows) {
          if (Array.isArray(row) && typeof row[0] === 'string') {
            /* stored titles reference tags by uuid — render the expanded
               tag as its readable #name, matching the outliner's display */
            let text = row[0]
            if (typeof row[3] === 'string')
              text = text.split(`#[[${row[3]}]]`).join(`#${tag}`)
            entries.push({
              text,
              page: typeof row[1] === 'string' ? row[1] : '',
              uuid: typeof row[2] === 'string' ? row[2] : '',
            })
          }
        }
      }
      usages.value = entries
      usagesFor.value = tag
    } catch {
      usages.value = []
      usagesFor.value = tag
    }
  }

  function toggleExpand(tag: string): void {
    if (expandedTag.value === tag) {
      expandedTag.value = ''
    } else {
      expandedTag.value = tag
      void loadUsages(tag)
    }
  }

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
            variant: sortType.value === option.value ? 'primary' : 'ghost',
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
              visible.slice(0, 200).map((tag) => {
                const rows: unknown[] = [
                  ui.button({
                    label: `#${tag.name}`,
                    variant: 'ghost',
                    onPress: () => toggleExpand(tag.name),
                    children: [
                      ui.row({ cross: 'center', gap: 6 }, [
                        ui.text({
                          content: expandedTag.value === tag.name ? '\u25be' : '\u25b8',
                          size: 12,
                          color: '#868e96',
                        }),
                        ui.text({ content: `#${tag.name}`, size: 14 }),
                        ui.spacer({ fraction: 1 }),
                        /* count badge: 12px on the original's elevation2
                           chip; the portable approximation is muted small
                           text aligned to the row's trailing edge */
                        ui.text({ content: String(tag.count), size: 12, color: '#868e96' }),
                      ]),
                    ],
                  }),
                ]
                if (expandedTag.value === tag.name) {
                  if (usagesFor.value === tag.name && usages.value.length > 0) {
                    for (const entry of usages.value.slice(0, 100)) {
                      const snippet = entry.text.length > 120 ? entry.text.slice(0, 120) + '\u2026' : entry.text
                      rows.push(
                        ui.button({
                          label: entry.text.slice(0, 60),
                          variant: 'ghost',
                          onPress: () => {
                            if (entry.uuid) void logseq.App.navigate({ kind: 'block', uuid: entry.uuid })
                          },
                          children: [
                            ui.row({ cross: 'center', gap: 6 }, [
                              /* block usage badge: orange family like the
                                 original's orange3/orange9 'B' chip */
                              ui.text({ content: 'B', size: 12, weight: 700, color: '#d9480f' }),
                              ui.column({ gap: 0 }, [
                                ui.text({ content: snippet, size: 12 }),
                                entry.page
                                  ? ui.text({ content: entry.page, size: 12, color: '#868e96' })
                                  : ui.text({ content: '', size: 12 }),
                              ]),
                            ]),
                          ],
                        })
                      )
                    }
                  } else if (usagesFor.value === tag.name) {
                    rows.push(ui.text({ content: 'No usage entries', size: 12, color: '#868e96' }))
                  } else {
                    rows.push(ui.text({ content: 'Loading\u2026', size: 12, color: '#868e96' }))
                  }
                }
                return ui.column({ gap: 2 }, rows as never[])
              })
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
