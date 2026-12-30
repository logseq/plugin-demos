import { logseq } from '@logseq/libs'

// The native broker counts every string and value in each query response.
// Keep title-bearing rows in small batches even when a board has hundreds of tasks.
export async function queryRows(query: string, ids: number[], current: () => boolean) {
  const batches: unknown[] = []
  // Six 2,000-scalar titles leave 17 KiB for page titles and row metadata.
  const batchSize = 6
  for (let start = 0; start < ids.length && current(); start += batchSize) {
    batches.push(await logseq.DB.datascriptQuery(query, ids.slice(start, start + batchSize)))
  }
  return batches
}
