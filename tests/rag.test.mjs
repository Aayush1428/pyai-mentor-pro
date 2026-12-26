import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { strToU8, zipSync } from 'fflate'
import { chunkPages } from '../src/rag/chunk.js'
import { readPptx } from '../src/rag/pptx.js'
import { rankChunks } from '../src/rag/search.js'
import { createTokenizer } from '../src/rag/tokenizer.js'
import { buildNotesPrompt, readCitations } from '../src/rag/index.js'

const words = (text) => text.split(/\s+/).filter(Boolean)

test('chunks stay small, overlap, keep their page and lose no text', () => {
  const sentences = Array.from({ length: 60 }, (_, i) => `Sentence number ${i} explains one small idea here.`)
  const chunks = chunkPages([
    { location: 'page 1', text: sentences.join(' ') },
    { location: 'page 2', text: 'Short page.' },
    { location: 'page 3', text: Array.from({ length: 300 }, (_, i) => `w${i}`).join(' ') },
  ])
  assert.ok(chunks.every((chunk) => words(chunk.text).length <= 110))
  const first = chunks.filter((chunk) => chunk.location === 'page 1')
  for (const sentence of sentences) assert.ok(first.some((chunk) => chunk.text.includes(sentence)), sentence)
  assert.ok(first[0].text.split('\n').some((line) => first[1].text.includes(line)), 'neighbouring chunks overlap')
  assert.deepEqual(chunks.filter((chunk) => chunk.location === 'page 2').map((chunk) => chunk.text), ['Short page.'])
  const long = chunks.filter((chunk) => chunk.location === 'page 3').map((chunk) => chunk.text).join(' ')
  assert.ok(long.includes('w0') && long.includes('w299'))
})

test('hybrid search finds passages by meaning or by exact term, and rejects unrelated questions', () => {
  const chunk = (text, vector) => ({ docName: 'n.pdf', location: 'page 1', text, vector })
  const chunks = [
    chunk('Models that memorise the training set fail on new data.', [1, 0, 0]),
    chunk('Call heapq.heappush to add an item.', [0, 1, 0]),
    chunk('Paris is a city.', [0, 0, 1]),
  ]
  assert.match(rankChunks('overfitting', [0.9, 0.1, 0], chunks)[0].text, /memorise/)
  assert.match(rankChunks('heappush', [0.2, 0.1, 0.2], chunks)[0].text, /heappush/)
  assert.deepEqual(rankChunks('photosynthesis in plants', [0.1, 0.1, 0.1], chunks), [])
  assert.deepEqual(rankChunks('anything', [1, 0, 0], []), [])
})

test('PowerPoint slides are read in presentation order with notes, equations and pictures', () => {
  const slide = (body) => strToU8(`<p:sld><p:txBody>${body}</p:txBody></p:sld>`)
  const rel = (id, target) => `<Relationship Id="${id}" Type="t" Target="${target}"/>`
  const file = zipSync({
    'ppt/presentation.xml': strToU8('<p:sldIdLst><p:sldId id="256" r:id="rId9"/><p:sldId id="257" r:id="rId3"/></p:sldIdLst>'),
    'ppt/_rels/presentation.xml.rels': strToU8(rel('rId3', 'slides/slide1.xml') + rel('rId9', 'slides/slide2.xml')),
    'ppt/slides/slide1.xml': slide('<a:p><a:pPr/><a:r><a:t>Second</a:t></a:r></a:p>'),
    'ppt/slides/slide2.xml': slide('<a:p><a:r><a:t>Bias &amp; </a:t></a:r><a:r><a:t>variance</a:t></a:r></a:p><a:p><m:t>x&lt;1</m:t></a:p>'),
    'ppt/slides/_rels/slide2.xml.rels': strToU8(rel('r1', '../notesSlides/notesSlide1.xml') + rel('r2', '../media/image1.png')),
    'ppt/notesSlides/notesSlide1.xml': slide('<a:p><a:r><a:t>Speaker note</a:t></a:r></a:p><a:p><a:fld><a:t>1</a:t></a:fld></a:p>'),
    'ppt/media/image1.png': new Uint8Array([1, 2, 3]),
  })
  const slides = readPptx(file)
  assert.deepEqual(slides.map(({ location, text }) => [location, text]), [
    ['slide 1', 'Bias & variance\nx<1\nSpeaker note'],
    ['slide 2', 'Second'],
  ])
  assert.equal(slides[0].images.length, 1)
  assert.throws(() => readPptx(new Uint8Array([0, 1, 2])))
})

test('answers keep only the sources they cite and ignore list indexes in code', () => {
  const sources = ['a', 'b', 'c'].map((name) => ({ docName: `${name}.pdf`, location: 'page 2', text: name }))
  assert.match(buildNotesPrompt('Why?', sources).user, /\[2\] b\.pdf, page 2\nb/)
  const answer = readCitations('Fact 【3†L1】. Use `nums[1]`.\n```python\nx[2]\n```', sources)
  assert.match(answer.text, /^Fact \[3\]\./)
  assert.deepEqual(answer.sources.map((source) => source.number), [3])
  assert.deepEqual(readCitations('Both [1, 2].', sources).sources.map((source) => source.docName), ['a.pdf', 'b.pdf'])
  assert.deepEqual(readCitations("Your notes don't cover this.", sources).sources, [])
})

test('tokenizer matches the reference BERT tokenizer', () => {
  const tokenize = createTokenizer(readFileSync(new URL('../public/models/all-MiniLM-L6-v2/vocab.txt', import.meta.url), 'utf8'))
  // Expected ids come from the Hugging Face tokenizers library
  assert.deepEqual(tokenize('Café overfitting: x**2!'), [101, 7668, 2058, 8873, 13027, 1024, 1060, 1008, 1008, 1016, 999, 102])
  assert.equal(tokenize('word '.repeat(400)).length, 256)
})
