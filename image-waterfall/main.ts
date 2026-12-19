import { logseq, ui } from '@logseq/libs'

type AssetItem = {
  entity: number
  id: string
  url: string
  type: string
  width: number
  height: number
  aspect: number
  title: string
  pageTitle: string
  pageUuid: string
  external: boolean
  createdAt: number
}

type Density = 'cozy' | 'compact'

const INITIAL_BATCH = 24
const BATCH_SIZE = 24
const SCAN_PAGE_SIZE = 96
const GAP = 12
const CARD_PADDING = 6
const CARD_TEXT_HEIGHT = 52
const IMAGE_TYPES = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'bmp', 'ico', 'heic', 'heif', 'jxl', 'cr2']
const SURFACE = '#f6f5f2'
const CARD = '#fffefd'
const LINE = '#ddd8d0'
const TEXT = '#24211c'
const MUTED = '#716a5e'

const opened = { value: false }
let hostWidth = 1280
let scanAfter = 0
let scanDone = false
let totalAssetCount = 0
let loadInProgress = false
let scanForFilterPending = false
let draftQuery = ''

const loading = logseq.state(false)
const error = logseq.state('')
const items = logseq.state<AssetItem[]>([])
const query = logseq.state('')
const density = logseq.state<Density>('cozy')
const visibleCount = logseq.state(INITIAL_BATCH)
const detailIndex = logseq.state<number | null>(null)

function uuidText(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(uuidText).join('')
  if (value && typeof value === 'object') {
    const object = value as Record<string, unknown>
    for (const key of ['uuid', 'value', 'id']) {
      if (typeof object[key] === 'string') return object[key] as string
    }
  }
  return String(value ?? '')
}

function numberValue(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  if (value && typeof value === 'object') {
    const object = value as Record<string, unknown>
    if (typeof object.int64 === 'string' || typeof object.int64 === 'number') return numberValue(object.int64)
    if (typeof object.value === 'string' || typeof object.value === 'number') return numberValue(object.value)
  }
  return 0
}

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value : String(value ?? '')
}

function cleanTitle(raw: string, id: string, type: string): string {
  const trimmed = raw.trim()
  const withoutMarkdown = trimmed
    .replace(/^!?\[[^\]]*\]\([^)]*\)\s*/g, '')
    .replace(/[#*`\[\]]/g, '')
    .trim()
  if (withoutMarkdown) return withoutMarkdown
  return `${id.slice(0, 8)}.${type}`
}

function isImageType(type: string): boolean {
  return IMAGE_TYPES.includes(type.toLowerCase())
}

function collectRows(value: unknown, arity: number): unknown[][] {
  if (!Array.isArray(value)) return []
  if (
    value.length >= arity &&
    typeof value[2] === 'string' &&
    typeof value[5] === 'string' &&
    typeof value[6] === 'string'
  ) {
    return [value]
  }
  const rows: unknown[][] = []
  for (const entry of value) rows.push(...collectRows(entry, arity))
  return rows
}

function scanPage(value: unknown): { ids: number[]; count: number } | null {
  if (!Array.isArray(value)) return null
  if (value.length === 2 && Array.isArray(value[0]) && typeof value[1] === 'number') {
    const ids = value[0].filter((entry): entry is number => typeof entry === 'number' && Number.isFinite(entry))
    return { ids, count: value[1] }
  }
  for (const child of value) {
    const found = scanPage(child)
    if (found) return found
  }
  return null
}

function assetScanQuery(after: number): string {
  const pagination = after > 0 ? `[(> ?e ${Math.trunc(after)})]` : ''
  return `[:find (min ${SCAN_PAGE_SIZE} ?e) (count ?e)
    :where
    [?asset-class :db/ident :logseq.class/Asset]
    [?e :block/tags ?asset-class]
    [?e :logseq.property.asset/type ?type]
    [(or ${IMAGE_TYPES.map((type) => `(= ?type "${type}")`).join(' ')})]
    ${pagination}]`
}

async function loadAssets(reset = true, scanAll = false): Promise<void> {
  if (loadInProgress) return
  loadInProgress = true
  loading.value = true
  if (error.value) error.value = ''
  if (reset) {
    scanAfter = 0
    scanDone = false
    totalAssetCount = 0
  }
  try {
    const parsedAll: AssetItem[] = []
    const scanAllPages = scanAll || query.value.trim().length > 0
    let firstScan = reset
    while (!scanDone) {
      const scan = scanPage(await logseq.DB.datascriptQuery(assetScanQuery(scanAfter)))
      const ids = scan?.ids ?? []
      if (firstScan) {
        totalAssetCount = scan?.count ?? 0
        firstScan = false
      }
      scanDone = ids.length < SCAN_PAGE_SIZE
      if (!ids.length) break
      scanAfter = Math.max(...ids)
      const result = await logseq.DB.datascriptQuery(`[:find ?e ?uuid ?type ?width ?height ?pageTitle ?blockTitle ?externalUrl ?pageUuid ?created
        :in $ [?e ...]
        :where
        [?e :block/uuid ?uuid]
        [?e :logseq.property.asset/type ?type]
        [(get-else $ ?e :logseq.property.asset/width 0) ?width]
        [(get-else $ ?e :logseq.property.asset/height 0) ?height]
        [(get-else $ ?e :logseq.property.asset/external-url "") ?externalUrl]
        [(get-else $ ?e :block/title "") ?blockTitle]
        [(get-else $ ?e :block/created-at 0) ?created]
        [?e :block/page ?page]
        [?page :block/uuid ?pageUuid]
        [(get-else $ ?page :block/title "Untitled") ?pageTitle]]`, ids)

      const parsed: AssetItem[] = []
      for (const row of collectRows(result, 10)) {
        const entity = numberValue(row[0])
        const id = uuidText(row[1])
        const type = stringValue(row[2]).toLowerCase()
        if (!entity || !id || !isImageType(type)) continue
        const width = numberValue(row[3])
        const height = numberValue(row[4])
        const externalUrl = stringValue(row[7]).trim()
        const url = externalUrl || `asset:${id}.${type}`
        const aspect = width > 0 && height > 0 ? width / height : 4 / 3
        parsed.push({
          entity,
          id,
          url,
          type,
          width,
          height,
          aspect,
          title: cleanTitle(stringValue(row[6]), id, type),
          pageTitle: stringValue(row[5]) || 'Untitled',
          pageUuid: uuidText(row[8]),
          external: externalUrl.length > 0,
          createdAt: numberValue(row[9]),
        })
      }
      parsed.sort((a, b) => a.entity - b.entity)
      parsedAll.push(...parsed)
      if (!scanAllPages) break
    }
    items.value = reset ? parsedAll : [...items.value, ...parsedAll]
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
    if (reset) items.value = []
  } finally {
    loading.value = false
    loadInProgress = false
    if (scanForFilterPending && query.value.trim() && !scanDone) {
      scanForFilterPending = false
      void loadAssets(false, true)
    } else {
      scanForFilterPending = false
    }
  }
}

function applyFilter(): void {
  if (draftQuery !== query.value) {
    query.value = draftQuery
    if (detailIndex.value !== null) detailIndex.value = null
    if (visibleCount.value !== INITIAL_BATCH) visibleCount.value = INITIAL_BATCH
  }
  if (draftQuery.trim() && !scanDone) {
    if (loadInProgress) scanForFilterPending = true
    else void loadAssets(false, true)
  }
}

function filteredItems(): AssetItem[] {
  const needle = query.value.trim().toLowerCase()
  if (!needle) return items.value
  return items.value.filter((item) =>
    item.title.toLowerCase().includes(needle) ||
    item.pageTitle.toLowerCase().includes(needle) ||
    item.type.includes(needle)
  )
}

function masonryLayout(list: AssetItem[]) {
  const popupWidth = Math.max(520, Math.round(hostWidth * 0.92) - 56)
  const targetWidth = density.value === 'compact' ? 208 : 248
  const count = Math.max(2, Math.min(5, Math.floor((popupWidth + GAP) / (targetWidth + GAP))))
  const columnWidth = Math.floor((popupWidth - (count - 1) * GAP) / count)
  const columns: AssetItem[][] = Array.from({ length: count }, () => [])
  const heights = Array.from({ length: count }, () => 0)

  list.forEach((item) => {
    let best = 0
    for (let column = 1; column < count; column += 1) {
      if (heights[column] < heights[best]) best = column
    }
    columns[best].push(item)
    heights[best] += Math.round((columnWidth - CARD_PADDING * 2) / item.aspect) + CARD_TEXT_HEIGHT + CARD_PADDING * 2 + GAP
  })

  return { count, columnWidth, columns }
}

function fileSizeLabel(item: AssetItem): string {
  if (item.width > 0 && item.height > 0) return `${item.width}×${item.height}`
  return item.external ? 'external image' : item.type.toUpperCase()
}

function ellipsize(text: string, max = 30): string {
  const characters = Array.from(text)
  return characters.length > max ? `${characters.slice(0, max - 1).join('')}…` : text
}

function imageCard(item: AssetItem, index: number, columnWidth: number) {
  const imageWidth = Math.max(80, columnWidth - CARD_PADDING * 2)
  return ui.column({
    gap: 4,
    padding: CARD_PADDING,
    width: columnWidth,
    background: CARD,
    borderColor: LINE,
    borderWidth: 1,
    cornerRadius: 14,
  }, [
    ui.image({ url: item.url, alt: item.title, width: imageWidth, height: Math.max(72, Math.round(imageWidth / item.aspect)) }),
    ui.button({
      label: `${ellipsize(item.title, 18)} · ${fileSizeLabel(item)}`,
      variant: 'ghost',
      onPress: () => {
        detailIndex.value = index
      },
    }),
  ])
}

function detailOverlay(list: AssetItem[]) {
  const index = detailIndex.value
  if (index === null || !list[index]) return []
  const item = list[index]
  const detailWidth = Math.min(724, Math.max(240, Math.round(520 * item.aspect)))
  const detailHeight = Math.max(160, Math.round(detailWidth / item.aspect))
  const card = ui.column({
    gap: 12,
    padding: 18,
    width: 780,
    background: '#fffdf8',
    borderColor: LINE,
    borderWidth: 1,
    cornerRadius: 18,
    shadow: true,
  }, [
    ui.row({ main: 'space-between', cross: 'center' }, [
      ui.column({ gap: 2 }, [
        ui.text({ content: item.title, size: 18, weight: 750, color: TEXT, lineHeight: 22 }),
        ui.text({ content: `${item.pageTitle} · ${fileSizeLabel(item)}`, size: 12, color: MUTED, lineHeight: 16 }),
      ]),
      ui.button({ label: 'Close image details', icon: 'x', variant: 'outline', onPress: () => { detailIndex.value = null } }),
    ]),
    ui.align({
      alignment: 'center',
      child: ui.image({ url: item.url, alt: item.title, width: detailWidth, height: Math.min(520, detailHeight) }),
    }),
    ui.row({ main: 'space-between', cross: 'center' }, [
      ui.text({ content: `${index + 1} of ${list.length}`, size: 11, color: MUTED }),
      ui.row({ gap: 8 }, [
        ui.button({ label: 'Previous', variant: 'outline', onPress: () => {
          detailIndex.value = Math.max(0, index - 1)
        } }),
        ui.button({ label: 'Next', variant: 'outline', onPress: () => {
          detailIndex.value = Math.min(list.length - 1, index + 1)
        } }),
        ui.button({ label: 'Open page', variant: 'primary', onPress: () => {
          void logseq.App.navigate({ kind: 'page', uuid: item.pageUuid })
        } }),
      ]),
    ]),
  ])
  return [
    ui.column({
      widthViewport: 0.92,
      heightViewport: 0.88,
      background: '#111827cc',
    }, []),
    ui.column({
      widthViewport: 0.92,
      heightViewport: 0.88,
      main: 'center',
      cross: 'center',
    }, [card]),
  ]
}

function segmentedDensity() {
  const cozy = density.value === 'cozy'
  return ui.row({
    gap: 0,
    background: '#e9e4dc',
    cornerRadius: 10,
    padding: 2,
  }, [
    ui.button({ label: 'Cozy', variant: cozy ? 'primary' : 'ghost', onPress: () => { density.value = 'cozy' } }),
    ui.button({ label: 'Compact', variant: cozy ? 'ghost' : 'primary', onPress: () => { density.value = 'compact' } }),
  ])
}

void logseq.ready(async () => {
  try {
    const host = await logseq.App.getHostInfo()
    hostWidth = Math.max(800, Number((host as any)?.viewport?.width ?? 1280) || 1280)
  } catch (_err) {}

  await logseq.UI.popup(
    { key: 'main', title: 'Image Waterfall', width: 0.92, height: 0.88, chrome: 'framed' },
    () => {
      if (!opened.value) return ui.column({}, [])
      const all = filteredItems()
      const visible = all.slice(0, visibleCount.value)
      const layout = masonryLayout(visible)
      const galleryColumns = layout.columns.map((column) =>
        ui.column({ gap: GAP, width: layout.columnWidth }, column.map((item) => {
          const originalIndex = all.indexOf(item)
          return imageCard(item, originalIndex, layout.columnWidth)
        }))
      )

      const body = loading.value
        ? ui.column({ main: 'center', cross: 'center', paddingVertical: 90, gap: 8 }, [
            ui.text({ content: 'Loading image assets…', size: 14, color: MUTED }),
          ])
        : all.length === 0
          ? ui.column({ main: 'center', cross: 'center', paddingVertical: 80, gap: 8 }, [
              ui.text({ content: query.value ? 'No images match this filter.' : 'No image assets found in this graph.', size: 15, weight: 650, color: TEXT }),
              ui.text({ content: query.value ? 'Try a file name, source page, or image type.' : 'Upload an image asset in Logseq, then reopen the gallery.', size: 12, color: MUTED }),
            ])
          : ui.scroll(ui.column({ gap: 16, padding: 18 }, [
              ui.row({ gap: GAP, cross: 'start' }, galleryColumns),
              ...(all.length > visible.length || !scanDone ? [
                ui.row({ main: 'center' }, [
                  ui.button({
                    label: 'Show more images',
                    variant: 'outline',
                    onPress: () => {
                      void (async () => {
                        if (visibleCount.value + BATCH_SIZE > items.value.length && !scanDone) await loadAssets(false)
                        visibleCount.value += BATCH_SIZE
                      })()
                    },
                  }),
                ]),
              ] : []),
            ]))

      return ui.overlay([
        ui.column({ gap: 0, background: SURFACE, widthViewport: 0.92, heightViewport: 0.88 }, [
          ui.row({
            main: 'space-between',
            cross: 'center',
            gap: 14,
            paddingHorizontal: 18,
            paddingVertical: 12,
            background: '#fffdf8',
            borderColor: LINE,
            borderWidth: 1,
          }, [
            ui.column({ gap: 1 }, [
              ui.text({ content: 'Image Waterfall', size: 17, weight: 750, color: TEXT, lineHeight: 21 }),
              ui.text({ content: query.value ? `${all.length} of ${items.value.length} images` : totalAssetCount > items.value.length ? `${items.value.length} of ${totalAssetCount} images` : `${all.length} images`, size: 11, color: MUTED, lineHeight: 14 }),
            ]),
            ui.row({ gap: 10, cross: 'center' }, [
              ui.column({ width: 280 }, [
                ui.input({
                  value: draftQuery,
                  placeholder: 'Filter by title, page, or type…',
                  onChange: (args: any) => {
                    draftQuery = String(args?.value ?? '')
                  },
                  onSubmit: applyFilter,
                }),
              ]),
              ui.button({ label: 'Apply', variant: 'primary', onPress: applyFilter }),
              segmentedDensity(),
              ui.button({ label: loading.value ? 'Refreshing…' : 'Refresh', variant: 'outline', onPress: () => { void loadAssets() } }),
            ]),
          ]),
          error.value
            ? ui.column({ padding: 14 }, [ui.text({ content: error.value, color: '#b91c1c', size: 12 })])
            : body,
        ]),
        ...detailOverlay(all),
      ])
    }
  )

  const openGallery = () => {
    opened.value = true
    void logseq.UI.setPopupVisible('main', true)
    void loadAssets()
  }

  await logseq.App.registerToolbarItem(
    { key: 'image-waterfall', label: 'Open image waterfall', icon: 'image' },
    openGallery
  )

  await logseq.App.registerCommandPalette(
    { key: 'image-waterfall-open', label: 'Open image waterfall' },
    openGallery
  )

  await logseq.UI.onKey((event: any) => {
    if (detailIndex.value === null) return
    const list = filteredItems()
    const key = String(event?.key ?? '')
    if (key === 'Escape') detailIndex.value = null
    else if (key === 'ArrowLeft') detailIndex.value = Math.max(0, detailIndex.value - 1)
    else if (key === 'ArrowRight') detailIndex.value = Math.min(list.length - 1, detailIndex.value + 1)
    else if (key === 'Home') detailIndex.value = 0
    else if (key === 'End') detailIndex.value = Math.max(0, list.length - 1)
  })
})
