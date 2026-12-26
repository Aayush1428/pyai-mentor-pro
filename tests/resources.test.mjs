import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { curriculum, dsaCategories } from '../src/data/curriculum.js'
import { getDsaResources, getModelResources, getTopicResources } from '../src/data/resources.js'

const explorer = readFileSync(new URL('../src/modules/MLModelExplorer.jsx', import.meta.url), 'utf8')
const modelIds = [...explorer.matchAll(/\{ id: '([^']+)', name: '[^']+', category:/g)].map((m) => m[1])

const pages = [
  ...curriculum.phases.flatMap((p) => p.topics.map((t) => [`topic ${t.id}`, getTopicResources(t.id), ['read', 'watch', 'practice']])),
  ...dsaCategories.map((c) => [`DSA ${c.id}`, getDsaResources(c.id), ['read', 'watch', 'practice']]),
  ...modelIds.map((id) => [`model ${id}`, getModelResources(id), ['read', 'watch']]),
]

test('every topic, DSA category and ML model has complete, valid resources', () => {
  assert.ok(modelIds.length > 0)
  for (const [name, resources, required] of pages) {
    for (const group of required) assert.ok(resources?.[group]?.length, `${name} has no ${group} links`)
    for (const [group, items] of Object.entries(resources)) {
      const urls = items.map((item) => item.url)
      assert.equal(new Set(urls).size, urls.length, `${name} repeats a ${group} link`)
      for (const item of items) {
        assert.ok(item.title, `${name}: ${item.url} has no title`)
        assert.equal(new URL(item.url).protocol, 'https:', `${name}: ${item.url}`)
      }
    }
  }
})
