import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

function color(hex) {
  assert.match(hex, /^#[0-9a-f]{6}([0-9a-f]{2})?$/i)
  return hex.slice(1).match(/../g).map(byte => parseInt(byte, 16) / 255)
}

function over(hex, under = [0, 0, 0]) {
  const [r, g, b, alpha = 1] = color(hex)
  return [r, g, b].map((channel, i) => channel * alpha + under[i] * (1 - alpha))
}

// WCAG relative luminance operates on linear light after compositing in sRGB.
function luminance(rgb) {
  const [r, g, b] = rgb.map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function canvases({ colors, scene, materials }) {
  if (!scene) return [over(colors.surface.canvas)]
  // Measure every wallpaper stop under the veil, plus the solid fallback
  // used without backdrop effects. These are the shipped backgrounds only.
  const stops = scene.wallpaper.paint.stops.map(stop => over(scene.veil, over(stop.color)))
  return [...stops, over(materials.app.fallbackColor)].map(rgb => over(colors.surface.canvas, rgb))
}

for (const id of ['iawriter', 'night-owl', 'transparent']) {
  const theme = JSON.parse(readFileSync(new URL(`../${id}/theme.json`, import.meta.url)))
  for (const [mode, tokens] of Object.entries(theme.modes)) {
    test(`${id} ${mode} text and controls remain legible`, () => {
      const { text, surface, accent, border, editor, property } = tokens.colors
      const failures = new Set()
      function check(name, foreground, background, minimum = 4.5) {
        const a = luminance(over(foreground, background))
        const b = luminance(background)
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
        if (ratio < minimum) failures.add(`${name} ${ratio.toFixed(2)} < ${minimum}`)
      }
      for (const canvas of canvases(tokens)) {
        for (const role of ['primary', 'secondary', 'muted']) {
          for (const bg of [canvas, over(surface.raised, canvas), over(surface.elevated, canvas)]) {
            check(role, text[role], bg)
          }
        }
        const brightness = tokens.materials?.sidebar.backdrop.brightness ?? 1
        check('sidebar', text.sidebar, canvas.map(c => c * brightness))
        check('property key', property.keyText, over(property.background, canvas))
        check('link', editor.link, canvas)
        check('hovered link', editor.linkHover, canvas)
        check('inline code', editor.inlineCodeText, over(editor.inlineCodeBackground, canvas))
        check('code', editor.codeText, over(editor.codeBackground, canvas))
        check('line numbers', editor.codeLineNumber, over(editor.codeBackground, canvas))
        check('checkbox', editor.checkboxBorder, canvas, 3)
        check('check mark', editor.checkboxCheck, over(editor.checkboxFill, canvas), 3)
        check('focus', border.focus, canvas, 3)
        // Transparent intentionally inherits the user's accent from the host.
        if (id !== 'transparent') {
          check('primary action', accent.onAccent, over(accent.primary, canvas))
          check('hovered action', accent.onAccent, over(accent.hover, canvas))
          check('active action', accent.onActive, over(accent.active, canvas))
        }
      }
      assert.deepEqual([...failures], [])
    })
  }
}
