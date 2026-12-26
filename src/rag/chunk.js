const CHUNK_WORDS = 110
const OVERLAP_WORDS = 25

const countWords = (text) => text.split(/\s+/).filter(Boolean).length

// Sentences or lines, with very long ones cut so that no unit exceeds a chunk
const splitUnits = (text) =>
  text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((unit) => unit.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .flatMap((unit) => {
      const words = unit.split(' ')
      const parts = []
      for (let i = 0; i < words.length; i += CHUNK_WORDS) parts.push(words.slice(i, i + CHUNK_WORDS).join(' '))
      return parts
    })

const chunkText = (text) => {
  const chunks = []
  let current = []
  let size = 0

  for (const unit of splitUnits(text)) {
    const words = countWords(unit)
    if (size && size + words > CHUNK_WORDS) {
      chunks.push(current.join('\n'))
      // Repeat the last few sentences so an idea split across chunks stays findable
      const overlap = []
      let overlapSize = 0
      for (const previous of [...current].reverse()) {
        overlapSize += countWords(previous)
        if (overlapSize > OVERLAP_WORDS || overlapSize + words > CHUNK_WORDS) break
        overlap.unshift(previous)
      }
      current = overlap
      size = overlap.reduce((sum, item) => sum + countWords(item), 0)
    }
    current.push(unit)
    size += words
  }

  if (current.length) chunks.push(current.join('\n'))
  return chunks
}

// Pages are chunked separately so every chunk keeps an exact page or slide number
export const chunkPages = (pages) =>
  pages.flatMap(({ location, text }) => chunkText(text).map((chunk) => ({ location, text: chunk })))
