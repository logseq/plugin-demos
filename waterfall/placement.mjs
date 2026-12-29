export const gap = 12
const minWidth = 212

function columns(width, count) {
  return Math.max(1, Math.min(count, 4, Math.floor((width + gap) / (minWidth + gap))))
}

export const waterfall = {
  widths({ width, count }) {
    const tracks = columns(width, count)
    return Array(count).fill((width - (tracks - 1) * gap) / tracks)
  },

  layout({ width, sizes }) {
    const bottoms = Array(columns(width, sizes.length)).fill(0)
    const frames = sizes.map(size => {
      const column = bottoms.indexOf(Math.min(...bottoms))
      const x = column * (size.width + gap)
      const y = bottoms[column]
      bottoms[column] = y + size.height + gap
      return { x, y, ...size }
    })
    return { height: frames.length ? Math.max(...bottoms) - gap : 0, frames }
  },
}
