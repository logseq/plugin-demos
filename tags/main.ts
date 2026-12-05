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

type UsageEntry = { text: string; page: string; uuid: string; kind: 'block' | 'page' }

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
     tag's usage entries instead of navigating away. The original's
     useTags.ts builds usages from exactly two queries, and both matter:

     1. direct membership — [?e :block/tags ?tagref]: entities carrying
        the tag. In file graphs these are pages with the tags:: property;
        in DB graphs block/tags is also the type/class edge, so #Tag's
        usages are the tag entities, #Journal's the journal pages, and so
        on — the same rows the original renders as page usages. The rows
        must NOT join :block/page: tagged entities are pages themselves
        and pages carry no :block/page edge, so that join silently
        empties the expansion (the rounds 1-2 regression).
     2. inline usage — [?b :block/refs ?ref] filtered to rows whose text
        really contains the hashtag. Referenced pages that are not tags
        never pass the content filter, exactly like the original.

     Count and expansion share one usage set: per tag, inline entries
     first, then membership entries whose uuid is not already an inline
     usage (in DB graphs an inline #tag also adds the membership edge,
     so the same block would otherwise count twice). */
  const expandedTag = logseq.state('')
  const usagesByTag = logseq.state<Record<string, UsageEntry[]>>({})

  function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  function inlineUsage(content: string, tag: string, tagUuid: string): boolean {
    const escaped = escapeRegExp(tag)
    if (new RegExp(`#${escaped}|#\\[\\[${escaped}\\]\\]`, 'i').test(content)) return true
    return tagUuid !== '' && content.toLowerCase().includes(`#[[${tagUuid.toLowerCase()}]]`)
  }

  function displayUsageText(content: string, tag: string, tagUuid: string): string {
    let text = content
    if (tagUuid) text = text.split(`#[[${tagUuid}]]`).join(`#${tag}`)
    return text
  }

  function toggleExpand(tag: string): void {
    expandedTag.value = expandedTag.value === tag ? '' : tag
  }

  async function reloadSettings(): Promise<void> {
    const settings = (await logseq.Settings.all()) as Record<string, unknown>
    const saved = String(settings.sortType ?? 'name-asc')
    sortType.value = (SORT_LABELS.some((s) => s.value === saved) ? saved : 'name-asc') as SortType
  }

  async function refresh(): Promise<void> {
    try {
      const grouped: Record<string, UsageEntry[]> = {}
      const seen: Record<string, Record<string, boolean>> = {}
      const push = (tag: string, entry: UsageEntry): void => {
        const seenFor = (seen[tag] ??= {})
        if (entry.uuid && seenFor[entry.uuid]) return
        if (entry.uuid) seenFor[entry.uuid] = true
        ;(grouped[tag] ??= []).push(entry)
      }

      /* inline usage first: content blocks referencing the tag in their
         text. Stored titles use the canonical #[[tag-uuid]] form, while
         older or externally imported rows can still contain the literal
         #name; accept both, exactly as the original's content filter
         does. These blocks are always outliner children, so the
         :block/page join is safe here — it only ever fails for tagged
         pages themselves, which this query never matches. */
      const inlineRows = (await logseq.DB.q(
        `[:find ?content ?t ?tuuid ?buuid ?pt
          :where
          [?b :block/refs ?tagent]
          [?b :block/title ?content]
          [?tagent :block/title ?t]
          [?tagent :block/uuid ?tuuid]
          [?b :block/uuid ?buuid]
          [?b :block/page ?p]
          [?p :block/title ?pt]]`
      )) as unknown
      if (Array.isArray(inlineRows)) {
        for (const row of inlineRows) {
          if (
            Array.isArray(row) &&
            typeof row[0] === 'string' &&
            typeof row[1] === 'string' &&
            typeof row[2] === 'string' &&
            typeof row[3] === 'string'
          ) {
            const content = row[0]
            const tag = row[1]
            const tagUuid = row[2]
            if (!inlineUsage(content, tag, tagUuid)) continue
            push(tag, {
              text: displayUsageText(content, tag, tagUuid),
              page: typeof row[4] === 'string' ? row[4] : '',
              uuid: row[3],
              kind: 'block',
            })
          }
        }
      }

      /* direct membership second — the original's rawPageTags query.
         No :block/page join: the tagged entities are pages themselves. */
      const memberRows = (await logseq.DB.q(
        `[:find ?t ?etitle ?euuid
          :where
          [?e :block/tags ?tagref]
          [?tagref :block/title ?t]
          [?e :block/title ?etitle]
          [?e :block/uuid ?euuid]]`
      )) as unknown
      if (Array.isArray(memberRows)) {
        for (const row of memberRows) {
          if (
            Array.isArray(row) &&
            typeof row[0] === 'string' &&
            typeof row[1] === 'string' &&
            typeof row[2] === 'string'
          ) {
            push(row[0], { text: row[1], page: '', uuid: row[2], kind: 'page' })
          }
        }
      }

      usagesByTag.value = grouped
      tags.value = Object.entries(grouped).map(([name, entries]) => ({
        name,
        count: entries.length,
      }))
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
                  const entries = usagesByTag.value[tag.name] ?? []
                  if (entries.length > 0) {
                    for (const entry of entries.slice(0, 100)) {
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
                              /* usage badge: the original's orange 'B'
                                 chip for block usages, blue 'P' for page
                                 usages */
                              entry.kind === 'page'
                                ? ui.text({ content: 'P', size: 12, weight: 700, color: '#1971c2' })
                                : ui.text({ content: 'B', size: 12, weight: 700, color: '#d9480f' }),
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
                  } else {
                    rows.push(ui.text({ content: 'No usage entries', size: 12, color: '#868e96' }))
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
