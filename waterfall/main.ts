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
  const supported = logseq.baseInfo.workspace?.operations.includes('UI.registerLayout')
  if (supported) await logseq.UI.registerLayout('shortest', waterfall)
  const stacked = logseq.state(false)
  const expanded = logseq.state(false)
  await logseq.UI.pane({ key: 'notes', title: 'Waterfall' }, () =>
    ui.scroll(ui.column({ padding: 16, gap: 16 }, [
      ui.text({ content: 'Harbour field notes', size: 24, weight: 700 }),
      ui.row({ gap: 8, flexWrap: true }, [
        supported ? ui.button({
          label: stacked.value ? 'Use waterfall' : 'Use single column',
          variant: 'outline',
          onPress: () => { stacked.value = !stacked.value },
        }) : ui.text('This host supports single-column notes only.'),
        ui.button({
          label: expanded.value ? 'Shorten first note' : 'Expand first note',
          variant: 'outline',
          onPress: () => { expanded.value = !expanded.value },
        }),
      ]),
      ui.column({ gap, ...(supported && !stacked.value ? { layout: 'shortest' } : {}) },
        notes.map(([time, title, body], index) =>
          ui.column({ gap: 7, padding: 16, background: 'card', borderColor: 'border', borderWidth: 1, cornerRadius: 12 }, [
            ui.text({ content: time, mono: true, size: 12, color: 'muted-foreground' }),
            ui.text({ content: title, size: 17, weight: 600 }),
            ui.text({ content: index === 0 && expanded.value
              ? body + ' At the foot of the steps a tide gauge is almost bare. By noon the water will reach the brass ring where the pilot ties up.'
              : body, size: 14, lineHeight: 20 }),
          ]))),
    ])))
})
