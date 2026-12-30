import { logseq, ui, type UiInlineRun } from '@logseq/libs'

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

type UsageEntry = {
  text: string
  page: string
  uuid: string
  kind: 'block' | 'page'
  parentUuid: string
  pageUuid: string
  parentPath: string[]
}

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
  const firstTag = logseq.state(0)
  const pageSize = 32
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

     Expansion entries are per tag, inline entries first, then membership
     entries whose uuid is not already an inline usage (in DB graphs an
     inline #tag also adds the membership edge, so the same block would
     otherwise count twice). Initial badges use the same uuid union over
     compact edge rows, then adopt the exact content-filtered count when
     that tag is expanded. */
  const expandedTag = logseq.state('')
  const usagesByTag = logseq.state(new Map<string, UsageEntry[]>())
  const usagePages = logseq.state<Record<string, number>>({})
  const loadingTag = logseq.state('')
  /* Lazy entries are the portable resource contract: initial paint only
     carries compact tag/uuid rows for counts. Full block text is queried
     one tag at a time when that row expands, so a graph-sized result can
     no longer exceed the bridge message budget during activation. */
  let usageGeneration = 0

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

  /* The original renders matching hashtags through a yellow <mark>. The
     portable rich-text run carries the same semantic distinction as a
     background-colored inline run rather than as markup injected into text. */
  function highlightedUsageRuns(text: string, tag: string): UiInlineRun[] {
    const escaped = escapeRegExp(tag)
    const pattern = new RegExp(`#${escaped}|#\\[\\[${escaped}\\]\\]`, 'gi')
    const runs: UiInlineRun[] = []
    let offset = 0
    for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
      if (match.index > offset) runs.push({ kind: 'text', text: text.slice(offset, match.index) })
      runs.push({ kind: 'text', text: match[0], background: '#fff8c5' })
      offset = match.index + match[0].length
    }
    if (offset < text.length || runs.length === 0) runs.push({ kind: 'text', text: text.slice(offset) })
    return runs
  }

  function toggleExpand(tag: string): void {
    if (expandedTag.value === tag) {
      expandedTag.value = ''
      loadingTag.value = ''
      return
    }
    expandedTag.value = tag
    usagePages.value = { ...usagePages.value, [tag]: 0 }
    if (!usagesByTag.value.has(tag)) void loadUsages(tag)
  }

  async function reloadSettings(): Promise<void> {
    const settings = (await logseq.Settings.all()) as Record<string, unknown>
    const saved = String(settings.sortType ?? 'name-asc')
    sortType.value = (SORT_LABELS.some((s) => s.value === saved) ? saved : 'name-asc') as SortType
  }

  async function loadUsages(tag: string): Promise<void> {
    const generation = usageGeneration
    loadingTag.value = tag
    try {
      const entries: UsageEntry[] = []
      const seen: Record<string, boolean> = {}
      const push = (entry: UsageEntry): void => {
        if (entry.uuid && seen[entry.uuid]) return
        if (entry.uuid) seen[entry.uuid] = true
        entries.push(entry)
      }

      /* Expansion-time inline query: constrained to this one tag before
         any block text crosses the bridge. Stored titles use the canonical
         #[[tag-uuid]] form, while older or externally imported rows can
         still contain the literal #name; accept both, exactly as the
         original's content filter does. */
      const inlineRows = (await logseq.DB.q(
        `[:find ?content ?tuuid ?buuid ?pt ?parentuuid ?puuid ?parenttitle
          :in $ ?tagname
          :where
          [?tagent :block/title ?tagname]
          [?b :block/refs ?tagent]
          [?b :block/title ?content]
          [?tagent :block/uuid ?tuuid]
          [?b :block/uuid ?buuid]
          [?b :block/page ?p]
          [?p :block/title ?pt]
          [?b :block/parent ?parent]
          [?parent :block/uuid ?parentuuid]
          [?parent :block/title ?parenttitle]
          [?p :block/uuid ?puuid]]`,
        tag
      )) as unknown
      if (Array.isArray(inlineRows)) {
        for (const row of inlineRows) {
          if (
            Array.isArray(row) &&
            typeof row[0] === 'string' &&
            typeof row[1] === 'string' &&
            typeof row[2] === 'string'
          ) {
            const content = row[0]
            const tagUuid = row[1]
            if (!inlineUsage(content, tag, tagUuid)) continue
            push({
              text: displayUsageText(content, tag, tagUuid),
              page: typeof row[3] === 'string' ? row[3] : '',
              uuid: row[2],
              kind: 'block',
              parentUuid: typeof row[4] === 'string' ? row[4] : '',
              pageUuid: typeof row[5] === 'string' ? row[5] : '',
              parentPath: typeof row[6] === 'string' && typeof row[4] === 'string' && row[4] !== row[5] ? [row[6]] : [],
            })
          }
        }
      }

      /* Direct membership — the original's rawPageTags query, likewise
         constrained to the expanded tag. No :block/page join: tagged
         entities are pages themselves. */
      const memberRows = (await logseq.DB.q(
        `[:find ?etitle ?euuid
          :in $ ?tagname
          :where
          [?tagref :block/title ?tagname]
          [?e :block/tags ?tagref]
          [?e :block/title ?etitle]
          [?e :block/uuid ?euuid]]`,
        tag
      )) as unknown
      if (Array.isArray(memberRows)) {
        for (const row of memberRows) {
          if (Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'string') {
            push({ text: row[0], page: '', uuid: row[1], kind: 'page', parentUuid: '', pageUuid: '', parentPath: [] })
          }
        }
      }

      if (generation === usageGeneration) {
        usagesByTag.value = new Map(usagesByTag.value).set(tag, entries)
        /* The initial count is assembled from compact reference edges and
           can include plain [[tag]] links that the original's content
           filter rejects. Once the expanded tag's real entries are loaded,
           replace it with the exact count. */
        tags.value = tags.value.map((item) =>
          item.name === tag ? { name: item.name, count: entries.length } : item
        )
        error.value = ''
      }
    } catch {
      if (generation === usageGeneration && expandedTag.value === tag) error.value = 'Could not load tag entries.'
    } finally {
      if (generation === usageGeneration && loadingTag.value === tag) loadingTag.value = ''
    }
  }

  async function refresh(): Promise<void> {
    const generation = ++usageGeneration
    try {
      usagesByTag.value = new Map()
      usagePages.value = {}
      loadingTag.value = ''

      /* Compact count refresh. These two queries deliberately omit block
         text: 145 ordinary usage rows otherwise exceed the 64 KiB bridge
         message budget before the first paint. Count union membership by
         entity uuid; expansion replaces a tag's edge-derived count with
         the exact content-filtered count after its lazy query. */
      const usageIds: Record<string, Record<string, boolean>> = Object.create(null)
      const add = (tag: string, uuid: string): void => {
        if (!uuid) return
        ;(usageIds[tag] ??= Object.create(null))[uuid] = true
      }

      const inlineRows = (await logseq.DB.q(
        `[:find ?t ?buuid
          :where
          [?b :block/refs ?tagent]
          [?tagent :block/title ?t]
          [?b :block/uuid ?buuid]]`
      )) as unknown
      if (Array.isArray(inlineRows)) {
        for (const row of inlineRows) {
          if (Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'string') {
            add(row[0], row[1])
          }
        }
      }

      const memberRows = (await logseq.DB.q(
        `[:find ?t ?euuid
          :where
          [?e :block/tags ?tagref]
          [?tagref :block/title ?t]
          [?e :block/uuid ?euuid]]`
      )) as unknown
      if (Array.isArray(memberRows)) {
        for (const row of memberRows) {
          if (Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'string') {
            add(row[0], row[1])
          }
        }
      }

      if (generation !== usageGeneration) return
      tags.value = Object.entries(usageIds).map(([name, ids]) => ({
        name,
        count: Object.keys(ids).length,
      }))
      error.value = ''
      if (expandedTag.value && usageIds[expandedTag.value]) await loadUsages(expandedTag.value)
      else expandedTag.value = ''
    } catch {
      if (generation === usageGeneration) error.value = 'Could not refresh tags.'
    }
  }

  function sortedTags(): Array<{ name: string; count: number }> {
    const needle = filter.value.trim().replace(/^#/, '').toLowerCase()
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
    const visible = sortedTags()
    const lastPage = Math.max(0, Math.ceil(visible.length / pageSize) - 1)
    const start = Math.min(firstTag.value, lastPage * pageSize)
    const end = Math.min(visible.length, start + pageSize)
    return ui.column({ gap: 6 }, [
      ui.searchField({
        value: filter,
        placeholder: 'Search tags',
        onChange: ({ value }) => {
          firstTag.value = 0
          filter.value = value
        },
      }),
      ui.row({ gap: 4, flexWrap: true },
        SORT_LABELS.map((option) =>
          ui.button({
            label: option.label,
            variant: sortType.value === option.value ? 'primary' : 'ghost',
            onPress: () => {
              firstTag.value = 0
              sortType.value = option.value
              void logseq.Settings.set('sortType', option.value)
            },
          })
        )
      ),
      ...(error.value ? [ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
        ui.text({ content: error.value, size: 13 }),
        ui.button({ label: 'Retry', variant: 'outline', onPress: refresh }),
      ])] : []),
      ...(lastPage > 0 ? [ui.row({ gap: 6, cross: 'center', flexWrap: true }, [
        ...(start ? [ui.button({ label: 'Previous tags', variant: 'outline', onPress: () => { firstTag.value = start - pageSize } })] : []),
        ui.text({ content: `${start + 1}–${end} of ${visible.length}`, size: 12, color: 'muted-foreground' }),
        ...(end < visible.length ? [ui.button({ label: 'Next tags', variant: 'outline', onPress: () => { firstTag.value = end } })] : []),
      ])] : []),
      visible.length === 0
        ? ui.text({ content: filter.value ? 'No matching tags' : 'No tags found', size: 12 })
        : ui.scroll(
            ui.column({ gap: 2 },
              visible.slice(start, end).map((tag) => {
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
                          color: 'muted-foreground',
                        }),
                        ui.text({ content: `#${tag.name}`, size: 14 }),
                        ui.spacer({ fraction: 1 }),
                        /* count badge: 12px on the original's elevation2
                           chip; the portable approximation is muted small
                           text aligned to the row's trailing edge */
                        ui.text({ content: String(tag.count), size: 12, color: 'muted-foreground' }),
                      ]),
                    ],
                  }),
                ]
                if (expandedTag.value === tag.name) {
                  const entries = usagesByTag.value.get(tag.name) ?? []
                  if (entries.length > 0) {
                    /* Paginate the rendered entries as well as their load
                       trigger. A single broad tag can legitimately have a
                       hundred usages; materializing every row as a button in
                       one UI tree is itself enough to exhaust the serialized
                       QuickJS invocation budget. Twenty rows matches the
                       original popup's scannable first page while keeping
                       expansion well inside the portable budget. */
                    const page = usagePages.value[tag.name] ?? 0
                    const pageStart = page * 20
                    const pageEnd = Math.min(entries.length, pageStart + 20)
                    const entryNodes: unknown[] = []
                    for (const entry of entries.slice(pageStart, pageEnd)) {
                      const snippet = entry.text.length > 120 ? entry.text.slice(0, 120) + '\u2026' : entry.text
                      const contextText = entry.kind === 'block'
                        ? [entry.page, ...entry.parentPath].filter(Boolean).join(' ➤ ')
                        : ''
                      entryNodes.push(
                        ui.button({
                          label: entry.text.slice(0, 60),
                          variant: 'ghost',
                          onPress: () => {
                            if (entry.kind === 'page') void logseq.App.navigate({ kind: 'page', title: entry.text })
                            else if (entry.uuid) void logseq.App.navigate({ kind: 'block', uuid: entry.uuid })
                          },
                          children: [
                            /* Original usage entries are padded rounded rows
                               (padding 8, radius 6) separated by 12px. */
                            ui.row({ cross: 'center', gap: 6, padding: 8, cornerRadius: 6 }, [
                              /* usage badge: the original's orange 'B'
                                 chip for block usages, blue 'P' for page
                                 usages */
                              entry.kind === 'page'
                                ? ui.row({ padding: 4, cornerRadius: 4, background: '#e7f1fb' }, [
                                    ui.text({ content: 'P', size: 12, weight: 700, color: '#1971c2' }),
                                  ])
                                : ui.row({ padding: 4, cornerRadius: 4, background: '#fff0e4' }, [
                                    ui.text({ content: 'B', size: 12, weight: 700, color: '#d9480f' }),
                                  ]),
                              ui.richText({
                                runs: [
                                  ...(contextText ? [{ kind: 'text' as const, text: contextText + ' — ' }] : []),
                                  ...highlightedUsageRuns(snippet, tag.name),
                                ],
                              }),
                            ]),
                          ],
                        })
                      )
                    }
                    entryNodes.forEach((node, index) => {
                      /* The surrounding tag-list column already contributes gap6 on both
                         sides of this spacer, yielding the original entries' visual gap12
                         without another nested column (which would exceed the portable
                         serializer depth budget for long usage lists). */
                      if (index > 0) rows.push(ui.spacer(6))
                      rows.push(node)
                    })
                    if (entries.length > 20) {
                      const pageControls: unknown[] = []
                      if (page > 0) {
                        pageControls.push(
                          ui.button({
                            label: 'Previous 20',
                            variant: 'outline',
                            onPress: () => {
                              usagePages.value = { ...usagePages.value, [tag.name]: page - 1 }
                            },
                          })
                        )
                      }
                      pageControls.push(
                        ui.text({
                          content: `${pageStart + 1}–${pageEnd} of ${entries.length}`,
                          size: 12,
                          color: 'muted-foreground',
                        })
                      )
                      if (pageEnd < entries.length) {
                        pageControls.push(
                          ui.button({
                            label: 'Next 20',
                            variant: 'outline',
                            onPress: () => {
                              usagePages.value = { ...usagePages.value, [tag.name]: page + 1 }
                            },
                          })
                        )
                      }
                      rows.push(ui.row({ gap: 6, cross: 'center', flexWrap: true }, pageControls as never[]))
                    }
                  } else if (loadingTag.value === tag.name) {
                    rows.push(ui.text({ content: 'Loading usage entries…', size: 12, color: 'muted-foreground' }))
                  } else {
                    rows.push(ui.text({ content: 'No usage entries', size: 12, color: 'muted-foreground' }))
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
  await logseq.App.onGraphChanged(refresh)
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
