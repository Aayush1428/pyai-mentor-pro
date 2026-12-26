import { strFromU8, unzipSync } from 'fflate'

const MAX_ENTRY_BYTES = 25 * 1024 * 1024
const NEEDED_FILES = /^ppt\/(presentation\.xml|slides\/|notesSlides\/|media\/.+\.(png|jpe?g)$|_rels\/presentation\.xml\.rels)/i

const decodeXml = (text) =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')

// Text runs (a:t) and equation text (m:t), one line per paragraph
const readParagraphs = (xml) =>
  [...xml.matchAll(/<a:p(?:\s[^>]*)?>([\s\S]*?)<\/a:p>/g)]
    .map(([, body]) =>
      [...body.matchAll(/<(?:a|m):t(?:\s[^>]*)?>([^<]*)<\/(?:a|m):t>|<a:br\b/g)]
        .map((match) => (match[1] === undefined ? '\n' : decodeXml(match[1])))
        .join('')
        .trim()
    )
    .filter((line) => line && !/^\d+$/.test(line))

const readRelations = (xml = '') =>
  [...xml.matchAll(/<Relationship\b[^>]*>/g)].map(([tag]) => ({
    id: tag.match(/\bId="([^"]+)"/)?.[1],
    target: tag.match(/\bTarget="([^"]+)"/)?.[1].replace(/^(\.\.\/|\/ppt\/)/, ''),
  }))

export const readPptx = (bytes) => {
  const files = unzipSync(bytes, { filter: (f) => NEEDED_FILES.test(f.name) && f.originalSize <= MAX_ENTRY_BYTES })
  const xml = (path) => (files[path] ? strFromU8(files[path]) : undefined)

  const order = Object.fromEntries(readRelations(xml('ppt/_rels/presentation.xml.rels')).map((r) => [r.id, r.target]))
  const slides = [...(xml('ppt/presentation.xml') || '').matchAll(/<p:sldId\b[^>]*\br:id="([^"]+)"/g)]
    .map(([, id]) => order[id])
    .filter((path) => files[`ppt/${path}`])
  if (!slides.length) throw new Error('No slides found')

  return slides.map((path, index) => {
    const relations = readRelations(xml(`ppt/${path.replace('slides/', 'slides/_rels/')}.rels`)).map((r) => r.target || '')
    const notes = relations.find((target) => target.startsWith('notesSlides/'))
    const lines = readParagraphs(xml(`ppt/${path}`))
    const noteLines = notes ? readParagraphs(xml(`ppt/${notes}`) || '') : []
    return {
      location: `slide ${index + 1}`,
      text: [...lines, ...noteLines].join('\n'),
      images: relations.filter((t) => t.startsWith('media/') && files[`ppt/${t}`]).map((t) => files[`ppt/${t}`]),
    }
  })
}
