import assert from 'node:assert/strict'

export function graphFixture(getPages, pairs) {
  return async (query, [ids]) => {
    const pages = getPages()
    if (query.includes('(max 96')) return [[pages.slice(0, 96).map((_, i) => i + 1), pages.length]]
    if (query.includes('(sample 384')) return [[pairs.slice(0, 384), pairs.length]]
    assert.ok(ids.length <= 24)
    return ids.map(id => {
      const p = pages[id - 1]
      return [id, p.uuid, p.title, p.createdAt ?? 0, 0, p.journalDay ?? 0]
    })
  }
}
