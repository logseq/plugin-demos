import { logseq, ui } from '@logseq/libs'

// A tall window gets a bottom tray so the board can use the full width.
// The controls scroll independently of the playing area.
export function boardLayout(boardWidth: number, boardHeight: number, sidebar = 272) {
  const size = logseq.state({ width: 1150, height: 760 })

  function resize(viewport: { width?: number; height?: number } | undefined) {
    const { width, height } = viewport ?? {}
    if (!width || !height || width <= 0 || height <= 0) return
    if (width !== size.value.width || height !== size.value.height) size.value = { width, height }
  }

  return {
    async open() {
      const info = await logseq.App.getHostInfo()
      resize(info.viewport as { width: number; height: number } | undefined)
      await logseq.UI.setPopupVisible('main', true)
    },
    probe: ui.positioned({
      key: 'viewport-probe', x: 0, y: 0, measure: true,
      child: ui.column({ widthViewport: 1, heightViewport: 1 }, []),
    }),
    measure(event: { measurements?: Record<string, { width: number; height: number }> }) {
      resize(event.measurements?.['viewport-probe'])
    },
    current() {
      const { width, height } = size.value
      const bottom = width < 680 && height >= width * 0.9
      const inset = bottom ? 8 : 12
      const panelWidth = bottom ? width - inset * 2 : Math.min(sidebar, Math.round(width * 0.43))
      const panelHeight = bottom ? Math.min(280, Math.round(height * 0.42)) : height - 2 * inset
      const freeWidth = width - (bottom ? 2 * inset : panelWidth + 3 * inset)
      const freeHeight = height - (bottom ? panelHeight + 3 * inset : 2 * inset)
      const scale = Math.max(0.01, Math.min(1.25, freeWidth / boardWidth, freeHeight / boardHeight))
      return {
        scale, panelWidth, bottom,
        offsetX: inset + (freeWidth - boardWidth * scale) / 2,
        offsetY: inset + (freeHeight - boardHeight * scale) / 2,
        controls(panel: ReturnType<typeof ui.column>) {
          return ui.align({ alignment: bottom ? 'bottom' : 'top-trailing', child:
            ui.column({
              padding: inset, width: panelWidth + 2 * inset, height: panelHeight + 2 * inset,
            }, [ui.scroll(panel)]),
          })
        },
      }
    },
  }
}
