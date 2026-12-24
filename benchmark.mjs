import assert from 'node:assert/strict'
import {cases, pages} from './corpus.mjs'
import {retrieve} from './retrieval.mjs'

assert.ok(pages.length >= 18)
assert.ok(pages.every(page => page.trim()))
assert.equal(new Set(pages).size, pages.length)
assert.ok(cases.length >= 120)
const comparable = ({q}) => q.trim().normalize('NFC').toLowerCase().replace(/\s+/g, ' ')
assert.equal(new Set(cases.map(comparable)).size, cases.length)
const counts = new Map()
for (const {group, q, page} of cases) {
  assert.ok(q.trim() && group.trim())
  assert.ok(Number.isInteger(page) && page >= 1 && page <= pages.length)
  const ranked = retrieve(pages, q)
  const row = counts.get(group) || {n: 0, first: 0, top3: 0, top5: 0}
  row.n++
  const at = ranked.findIndex(entry => entry.page === page)
  if (at === 0) row.first++; else console.log(page,ranked[0]?.page,q)
  if (at >= 0 && at < 3) row.top3++
  if (at >= 0 && at < 5) row.top5++
  counts.set(group, row)
}
const totals = {n: 0, first: 0, top3: 0, top5: 0}
for (const row of counts.values()) {
  for (const key of Object.keys(totals)) totals[key] += row[key]
}
console.table(Object.fromEntries([...counts, ['total', totals]]))
