import type { Params } from './model'

/* Direct port of v3.8.1 check-params.ts. The width regex deliberately finds
   the first digit sequence after arbitrary text following card-/board-. The
   mode regex is case-insensitive but preserves the captured spelling; the
   later exact lowercase comparisons therefore treat upper-case modes as a
   normal data board, just like the release. */
export function checkParams(content: string): Params {
  const rxToCheck: Record<string, RegExp> = {
    card_w: /card-(.*?)(\d+)/,
    board_w: /board-(.*?)(\d+)/,
    data_type: /(query-tasks|query|tasks)/i,
  }
  const styles: Record<string, string | undefined> = {
    card_w: '',
    board_w: '',
    data_type: '',
  }
  for (const key of Object.keys(rxToCheck)) {
    const match = rxToCheck[key].exec(content)
    if (match && match[2]) styles[key] = match[2]
    else if (match && match[0]) styles[key] = match[0]
    else delete styles[key]
  }
  return styles as Params
}

export function positiveWidth(value: string | undefined): number | undefined {
  if (!value) return undefined
  const width = Number(value)
  return Number.isFinite(width) && width > 0 ? width : undefined
}
