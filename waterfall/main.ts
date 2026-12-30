import { logseq, ui } from '@logseq/libs'
import { gap, waterfall } from './placement.mjs'

const notes = [
  ['06:10', 'Low tide', 'The steps below the old ferry landing are green again. Two herons are working the shallows, one at each end of the jetty.'],
  ['06:45', 'First crossing', 'Four bikes and a violin case on the first boat.'],
  ['07:20', 'East pier', 'The wind has turned. The flags on the customs house point inland.'],
  ['08:05', 'Chandlery', 'A row of brass bells by the door.'],
  ['09:15', 'Chart room', 'The charts still show a sandbar where the channel runs today. A pencil line marks a route around it, drawn by someone who knew when to wait.'],
  ['10:30', 'Breakwater', 'Counted thirteen cormorants before the rain came in.'],
  ['11:40', 'Signal hill', 'From here the two lighthouses line up perfectly. The keeper used to call this the narrow gate.'],
  ['12:10', 'Market', 'Last basket of plums.'],
  ['13:50', 'Dry dock', 'Fresh blue paint along the waterline. A pair of work gloves hangs from the rail, fingers pointing out to sea.'],
  ['14:25', 'Salt marsh', 'A boardwalk disappears into tall reeds.'],
  ['15:45', 'Fog bank', 'The far shore has vanished. Every few minutes a horn gives the harbour back its shape.'],
  ['17:00', 'Homeward', 'Caught the last boat with a minute to spare.'],
]

void logseq.ready(async () => {
  const registerLayout = 'registerLayout' in logseq.UI ? logseq.UI.registerLayout : undefined
  const measured = logseq.baseInfo.workspace?.operations.includes('UI.registerLayout') && typeof registerLayout === 'function'
  if (measured) await registerLayout('shortest', waterfall)
  const stacked = logseq.state(false)
  const expanded = logseq.state(false)
  const search = logseq.state('')
  await logseq.UI.pane({ key: 'notes', title: 'Waterfall' }, () => {
    const needle = search.value.trim().toLowerCase()
    const entries = notes.map(([time, title, body], index) => ({
      time, title,
      body: index === 0 && expanded.value
        ? body + ' At the foot of the steps a tide gauge is almost bare. By noon the water will reach the brass ring where the pilot ties up.'
        : body,
    })).filter(({ time, title, body }) => [time, title, body].some(text => text.toLowerCase().includes(needle)))
    const cards = entries.map(({ time, title, body }) =>
      ui.column({
        gap: 7, padding: 16, background: 'card', borderColor: 'border', borderWidth: 1, cornerRadius: 12,
        ...(!measured && !stacked.value ? { width: 212, shrink: 1 } : {}),
      }, [
        ui.text({ content: time, mono: true, size: 12, color: 'muted-foreground' }),
        ui.text({ content: title, size: 17, weight: 600 }),
        ui.text({ content: body, size: 14, lineHeight: 20 }),
      ]))
    return ui.scroll(ui.column({ padding: 16, gap: 16 }, [
      ui.column({ gap: 10 }, [
        ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
          ui.text({ content: 'Harbour field notes', size: 24, weight: 700 }),
          ui.text({ content: `${entries.length} of ${notes.length}`, size: 13, color: 'muted-foreground' }),
        ]),
        ui.searchField({
          value: search, placeholder: 'Find a time, place or phrase',
          onChange: ({ value }) => { search.value = value },
        }),
      ]),
      ui.row({ gap: 8, flexWrap: true }, [
        ui.button({
          label: !stacked.value ? 'Use single column' : measured ? 'Use waterfall' : 'Use grid',
          variant: 'outline',
          onPress: () => { stacked.value = !stacked.value },
        }),
        ...(needle ? [] : [ui.button({
          label: expanded.value ? 'Shorten first note' : 'Expand first note',
          variant: 'outline',
          onPress: () => { expanded.value = !expanded.value },
        })]),
      ]),
      entries.length === 0 ? ui.column({ gap: 8, padding: 16, cross: 'center' }, [
        ui.text({ content: 'No matching notes', weight: 600 }),
        ui.button({ label: 'Clear search', variant: 'outline', onPress: () => { search.value = '' } }),
      ]) : !measured && !stacked.value
        ? ui.row({ gap, cross: 'start', flexWrap: true }, cards)
        : ui.column({ gap, ...(measured && !stacked.value ? { layout: 'shortest' } : {}) }, cards),
    ]))
  })
})
