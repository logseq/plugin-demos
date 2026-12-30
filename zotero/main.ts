/* A local-first Zotero companion designed for the portable host runtime.

   Design intent (not a port of the legacy Zotero plugins): the primary flow is
   a focused reference picker. The user searches the already-running local
   Zotero library, scans a small set of readable cards, then either inserts a
   Logseq page reference at the writing location or opens a structured
   reference page. Metadata import is deliberately incremental: existing pages
   are never overwritten or duplicated. */

import { logseq, ui, type UiTree } from '@logseq/libs'

type ZoteroCreator = {
  firstName?: string
  lastName?: string
  name?: string
}

type ZoteroItem = {
  key: string
  title: string
  itemType: string
  creators: string[]
  year: string
  publication: string
  doi: string
  url: string
  abstract: string
}

type TargetContext = {
  blockUuid?: string
  pageUuid?: string
  pageTitle?: string
}

const DEFAULT_ENDPOINT = 'http://127.0.0.1:23119/api/users/0'
const MAX_TITLE = 180

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function clip(value: string, length: number): string {
  const characters = Array.from(value)
  return characters.length > length ? `${characters.slice(0, length - 1).join('')}…` : value
}

function plain(value: string): string {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

function creatorName(creator: ZoteroCreator): string {
  if (creator.name) return creator.name
  return [creator.firstName, creator.lastName].filter(Boolean).join(' ').trim()
}

function normalizeItem(raw: any): ZoteroItem | null {
  const data = raw?.data && typeof raw.data === 'object' ? raw.data : raw
  const key = text(raw?.key ?? data?.key)
  const title = text(data?.title)
  if (!key || !title) return null
  const creators = Array.isArray(data?.creators)
    ? data.creators.map(creatorName).filter(Boolean)
    : []
  const date = text(data?.date)
  const year = (date.match(/(?:^|\D)(\d{4})(?:\D|$)/) ?? [])[1] ?? ''
  return {
    key,
    title,
    itemType: text(data?.itemType) || 'reference',
    creators,
    year,
    publication: text(data?.publicationTitle ?? data?.bookTitle ?? data?.publisher),
    doi: text(data?.DOI ?? data?.doi),
    url: text(data?.url),
    abstract: plain(text(data?.abstractNote)),
  }
}

function pageTitle(item: ZoteroItem): string {
  /* Citation pages are meant to be referenced with [[...]]. Delimiters that
     terminate that syntax, and slashes that accidentally create namespaces,
     are normalized instead of leaking into unrelated graph structure. */
  const cleaned = item.title
    .replace(/[\[\]]/g, '')
    .replace(/\//g, '-')
    .replace(/\s+/g, ' ')
    .trim()
  return clip(cleaned || item.key, MAX_TITLE)
}

function authorsLabel(item: ZoteroItem): string {
  if (item.creators.length === 0) return 'Unknown author'
  const first = item.creators.slice(0, 3).join(', ')
  return item.creators.length > 3 ? `${first}, et al.` : first
}

function citationText(item: ZoteroItem): string {
  const pieces = [
    authorsLabel(item),
    item.year ? `(${item.year})` : '',
    item.title,
    item.publication,
  ].filter(Boolean)
  return pieces.join('. ')
}

function zoteroSelectUrl(item: ZoteroItem): string {
  return `zotero://select/library/items/${item.key}`
}

void logseq.ready(async () => {
  const query = logseq.state('')
  const results = logseq.state([] as ZoteroItem[])
  const status = logseq.state('Enter a title, author, year, or keyword to search your local Zotero library.')
  const searching = logseq.state(false)
  const importingKey = logseq.state('')
  const lastQuery = logseq.state('')
  const targetContext = logseq.state<TargetContext>({})
  let searchGeneration = 0

  await logseq.useSettingsSchema([
    {
      key: 'endpoint',
      type: 'string',
      title: 'Local API endpoint',
      description: 'Zotero 7 local API endpoint. Start Zotero before searching.',
      default: DEFAULT_ENDPOINT,
    },
    {
      key: 'resultLimit',
      type: 'number',
      title: 'Result limit',
      description: 'Maximum number of matching references shown in the search popup.',
      default: 8,
    },
  ])

  async function captureTarget(blockUuid?: string): Promise<void> {
    const next: TargetContext = {}
    if (blockUuid) next.blockUuid = blockUuid
    if (!next.blockUuid) {
      try {
        const editing = await logseq.Editor.checkEditing()
        if (typeof editing === 'string' && editing) next.blockUuid = editing
      } catch {
        /* editing state is optional context */
      }
    }
    try {
      const page = await logseq.Editor.getCurrentPage()
      if (page?.uuid) next.pageUuid = page.uuid
      if (page?.title || page?.name) next.pageTitle = page.title ?? page.name
    } catch {
      /* the import can fall back to today's journal */
    }
    targetContext.value = next
  }

  async function openSearch(blockUuid?: string): Promise<void> {
    await captureTarget(blockUuid)
    status.value = query.value.trim()
      ? 'Search again, or continue with the current results.'
      : 'Enter a title, author, year, or keyword to search your local Zotero library.'
    await logseq.UI.setPopupVisible('main', true)
  }

  async function fetchJson(url: string): Promise<any> {
    let statusCode = 0
    let body = ''
    let truncated = false
    await new Promise<void>((resolve, reject) => {
      void logseq.Network.fetchStream(
        {
          url,
          method: 'GET',
          headers: { accept: 'application/json' },
        },
        {
          onResponse: (response: { status: number }) => {
            statusCode = response.status
          },
          onChunk: (chunk: string) => {
            body += chunk
          },
          onDone: (result: { truncated: boolean }) => {
            truncated = result.truncated
            resolve()
          },
          onError: (error: { error: string }) => {
            reject(new Error(error.error || 'Could not reach the local Zotero API.'))
          },
        }
      ).catch(reject)
    })
    if (statusCode < 200 || statusCode >= 300) {
      throw new Error(`Zotero returned HTTP ${statusCode}.`)
    }
    if (truncated) {
      throw new Error('The Zotero response was truncated. Lower the result limit in plugin settings.')
    }
    try {
      return JSON.parse(body)
    } catch {
      throw new Error('Zotero returned invalid JSON.')
    }
  }

  async function search(): Promise<void> {
    const q = query.value.trim()
    if (!q) {
      status.value = 'Type a search query first.'
      return
    }
    if (searching.value || importingKey.value) return
    const generation = ++searchGeneration
    searching.value = true
    results.value = []
    status.value = `Searching Zotero for “${q}”…`
    try {
      const settings = await logseq.Settings.all()
      const endpoint = text(settings.endpoint ?? DEFAULT_ENDPOINT).replace(/\/+$/, '') || DEFAULT_ENDPOINT
      const configuredLimit = Number(settings.resultLimit ?? 8)
      const limit = Math.max(1, Math.min(12, Number.isFinite(configuredLimit) ? Math.floor(configuredLimit) : 8))
      const url = `${endpoint}/items/top?format=json&q=${encodeURIComponent(q)}&qmode=everything&limit=${limit}`
      const payload = await fetchJson(url)
      if (generation !== searchGeneration) return
      const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.items) ? payload.items : []
      const items = rows.map(normalizeItem).filter(Boolean) as ZoteroItem[]
      results.value = items
      lastQuery.value = q
      status.value = items.length
        ? `${items.length} result${items.length === 1 ? '' : 's'} for “${q}”.`
        : `No Zotero items matched “${q}”.`
    } catch (error) {
      if (generation !== searchGeneration) return
      results.value = []
      status.value = error instanceof Error ? error.message : String(error)
    } finally {
      if (generation === searchGeneration) searching.value = false
    }
  }

  function referenceBlocks(item: ZoteroItem): any[] {
    const links: any[] = [{ content: `Zotero: [Open in Zotero](${zoteroSelectUrl(item)})` }]
    if (item.doi) links.push({ content: `DOI: [${item.doi}](https://doi.org/${encodeURIComponent(item.doi).replace(/%2F/gi, '/')})` })
    if (item.url) links.push({ content: `URL: ${item.url}` })

    const properties: Record<string, string> = { 'zotero-key': item.key, 'item-type': item.itemType }
    if (authorsLabel(item)) properties.authors = authorsLabel(item)
    if (item.year) properties.year = item.year
    if (item.publication) properties.publication = item.publication
    if (item.doi) properties.doi = item.doi

    return [
      {
        content: citationText(item),
        properties,
        children: [
          { content: 'Links', children: links },
          {
            content: 'Abstract',
            children: [{ content: item.abstract || 'No abstract is available for this item.' }],
          },
          { content: 'Notes' },
        ],
      },
    ]
  }

  function blockHasZoteroKey(block: any, key: string): boolean {
    const markers = [`zotero://select/library/items/${key}`, `zotero://select/items/${key}`]
    const content = text(block?.content ?? block?.title ?? block?.fullTitle)
    if (markers.some((marker) => content.includes(marker))) return true
    return Array.isArray(block?.children) && block.children.some((child: any) => blockHasZoteroKey(child, key))
  }

  async function ownsReferencePage(page: any, key: string): Promise<boolean> {
    try {
      const blocks = (await logseq.Editor.getPageBlocksTree(page.uuid)) as any[]
      if (!Array.isArray(blocks)) return false
      const rootUuid = text(blocks[0]?.uuid)
      if (rootUuid) {
        try {
          const value = (await logseq.Editor.getBlockProperty(rootUuid, 'plugin.property.zotero/zotero-key')) as any
          if (text(value?.value ?? value) === key) return true
        } catch {
          /* older portable runtimes may not resolve plugin property values */
        }
      }
      return blocks.some((block) => blockHasZoteroKey(block, key))
    } catch {
      return false
    }
  }

  async function referencePage(item: ZoteroItem): Promise<{ page: any; created: boolean; title: string }> {
    const baseTitle = pageTitle(item)
    const titles = [baseTitle, `${baseTitle} (${item.key})`]

    for (const title of titles) {
      const existing = await logseq.Editor.getPage(title)
      if (existing?.uuid && (await ownsReferencePage(existing, item.key))) {
        return { page: existing, created: false, title }
      }
    }

    for (const title of titles) {
      const existing = await logseq.Editor.getPage(title)
      if (!existing?.uuid) {
        const page = await logseq.Editor.createPage(title, {}, { redirect: false })
        try {
          await logseq.Editor.insertBatchBlock(page.uuid, referenceBlocks(item), {})
        } catch (error) {
          try {
            await logseq.Editor.deletePage(page.uuid)
          } catch {
            /* best-effort cleanup; the original import error is more useful */
          }
          throw error
        }
        return { page, created: true, title }
      }
    }
    throw new Error(`A different page already uses the Zotero collision title for “${baseTitle}”.`)
  }

  async function withImportLock(item: ZoteroItem, action: () => Promise<void>): Promise<void> {
    if (importingKey.value) return
    importingKey.value = item.key
    try {
      await action()
    } catch (error) {
      status.value = error instanceof Error ? error.message : String(error)
    } finally {
      importingKey.value = ''
    }
  }

  async function insertCitation(item: ZoteroItem): Promise<void> {
    const target = targetContext.value
    await withImportLock(item, async () => {
      const { title } = await referencePage(item)
      const citation = `[[${title}]]`
      if (target.blockUuid) {
        await logseq.Editor.insertBlock(target.blockUuid, citation, { sibling: true })
      } else {
        let pageUuid = target.pageUuid
        if (!pageUuid) {
          const today = await logseq.Editor.getTodayPage()
          pageUuid = today?.uuid
        }
        if (!pageUuid) throw new Error('No target page is available for the citation.')
        await logseq.Editor.appendBlockInPage(pageUuid, citation)
      }
      status.value = `Inserted ${citation}${target.pageTitle ? ` in ${target.pageTitle}` : ''}.`
      await logseq.UI.showMsg(`Inserted citation for “${clip(item.title, 60)}”`, 'success')
      await logseq.UI.setPopupVisible('main', false)
    })
  }

  async function openReference(item: ZoteroItem): Promise<void> {
    await withImportLock(item, async () => {
      const { page, created } = await referencePage(item)
      await logseq.UI.setPopupVisible('main', false)
      await logseq.App.navigate({ kind: 'page', uuid: page.uuid })
      await logseq.UI.showMsg(created ? 'Reference imported.' : 'Opened existing reference page.', 'success')
    })
  }

  function resultCard(item: ZoteroItem): UiTree {
    const meta = [authorsLabel(item), item.year, item.publication, item.itemType].filter(Boolean).join(' · ')
    const busy = importingKey.value === item.key
    return ui.column(
      {
        gap: 8,
        padding: 12,
        background: 'card',
        borderColor: 'border',
        borderWidth: 1,
        cornerRadius: 10,
      },
      [
        ui.text({ content: clip(item.title, 220), size: 15, weight: 650, lineHeight: 21 }),
        ui.text({ content: meta, size: 12, color: 'muted-foreground', lineHeight: 17 }),
        ...(item.abstract
          ? [ui.text({ content: clip(item.abstract, 220), size: 12, color: 'muted-foreground', lineHeight: 17 })]
          : []),
        ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
          ui.button({
            label: busy ? 'Importing…' : 'Insert citation',
            variant: 'primary',
            onPress: () => {
              void insertCitation(item)
            },
          }),
          ui.button({
            label: busy ? 'Importing…' : 'Open reference',
            variant: 'outline',
            onPress: () => {
              void openReference(item)
            },
          }),
        ]),
      ]
    )
  }

  await logseq.UI.popup(
    { key: 'main', title: 'Zotero', width: 0.76, height: 0.82, chrome: 'framed' },
    () => {
      const cards = results.value.map(resultCard)
      const target = targetContext.value
      const destination = target.blockUuid ? 'Insert below the selected block'
        : target.pageUuid ? `Insert in ${clip(target.pageTitle || 'the current page', 72)}` : 'Insert in today’s journal'
      return ui.column({ gap: 10, padding: 2 }, [
        ui.row({ gap: 8, cross: 'end', flexWrap: true }, [
          ui.column({ widthViewport: 0.55 }, [
            ui.searchField({
              value: query,
              placeholder: 'Search local Zotero library…',
              onChange: ({ value }) => {
                if (value === query.value) return
                query.value = value
                searchGeneration++
                searching.value = false
                results.value = []
                lastQuery.value = ''
                status.value = value.trim() ? 'Press Enter to search Zotero.' : 'Search by title, author, year or keyword.'
              },
              onSubmit: () => {
                void search()
              },
            }),
          ]),
          ui.button({
            label: searching.value ? 'Searching…' : 'Search',
            variant: 'primary',
            onPress: () => {
              void search()
            },
          }),
        ]),
        ui.text({ content: destination, size: 12, weight: 600 }),
        ui.text({ content: status.value, size: 12, color: 'muted-foreground', lineHeight: 17 }),
        ui.viewport(cards.length
          ? ui.column({ gap: 8, padding: 2 }, cards)
          : ui.column({ main: 'center', cross: 'center', gap: 8, paddingVertical: 60 }, [
              ui.text({
                content: searching.value ? 'Searching the local library…' : lastQuery.value ? 'Try fewer words or an author’s last name.' : 'Keep Zotero open with local API access enabled.',
                size: 14,
                color: 'muted-foreground',
              }),
            ]), { anchor: 'start', resetToken: searchGeneration }),
      ])
    }
  )

  await logseq.App.registerToolbarItem(
    { key: 'zotero-search', label: 'Search Zotero library', icon: 'library' },
    () => {
      void captureTarget()
    }
  )

  await logseq.App.registerShortcut(
    { key: 'zotero-open', label: 'Search Zotero library', binding: 'ctrl+alt+z' },
    () => openSearch()
  )

  await logseq.App.registerCommandPalette(
    { key: 'zotero-palette', label: 'Zotero: search library' },
    () => openSearch()
  )

  await logseq.Editor.registerBlockContextMenuItem(
    { key: 'zotero-insert-citation', label: 'Zotero: insert citation' },
    (event: any) => {
      const blockUuid = typeof event?.blockUuid === 'string' ? event.blockUuid : undefined
      void openSearch(blockUuid)
    }
  )
})
