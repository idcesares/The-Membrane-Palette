// Local consistency checks for the experimental writing samples. No browser or network.
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'

const local = name => new URL(name, import.meta.url)
const read = name => readFile(local(name), 'utf8')
const [voice, samples, time, thought, presence] = await Promise.all(
  ['VERBAL-SYSTEM.md', 'VOICE-REVIEW.md', 'lab.html', 'thought.html', 'presence.html'].map(read)
)
for (const page of [voice, samples]) {
  assert.match(page, /\*\*ILLUSTRATIVE\*\*/)
  for (const [, target] of page.matchAll(/\]\(([^)]+)\)/g)) {
    assert.ok(!target.includes('://'), 'Keep review links local')
    await access(local(target.split('#')[0]))
  }
}
const counts = thought.match(/const data\s*=\s*(\[.*?\]);/)?.[1]
assert.ok(counts, 'Thought fixture moved. Review the sample claims against the new source.')
const groups = JSON.parse(counts)
assert.deepEqual(groups, [[[72,80],[6,20]], [[19,20],[32,80]]], 'Recheck all classroom copy')
const [a,b] = groups.map(rows => ({
  passed: rows.reduce((sum,[n]) => sum+n,0),
  size: rows.reduce((sum,[,n]) => sum+n,0),
  advanced: rows[1][0]*100/rows[1][1],
  projected: rows.reduce((sum,[p,n]) => sum+50*p/n,0)
}))
for (const phrase of [
  (a.size+b.size)+' alunos fictícios', (a.size+b.size)+' fictional students',
  a.passed+' aprovações e o B, '+b.passed, a.passed+' passes and B had '+b.passed,
  '6 of 20', '32 of 80', '6 aprovações em 20', '32 em 80'
]) assert.ok(samples.includes(phrase), 'Check sample wording for '+phrase)
for (const page of [samples,voice]) {
  for (const n of [a.projected,b.projected]) {
    for (const locale of ['en-US','pt-BR']) {
      const rate=n.toLocaleString(locale)+'%'
      assert.ok(page.includes(rate),'Check '+rate)
    }
  }
}
assert.ok(voice.includes(b.advanced+'% no grupo B e de '+a.advanced+'% no A'))
assert.ok(voice.includes(b.advanced+'% of B passed, compared with '+a.advanced+'% of A'))
for (const shutter of ['1/1000','1/15']) {
  assert.ok(time.includes("'"+shutter+"'") && samples.split(shutter+' s').length===3)
}
assert.match(presence,/id="caption"/)
assert.match(presence,/id="preview"/)
console.log('Passed · links, evidence labels, classroom figures, shutter examples and framing controls')
