const STOP_WORDS = new Set(
  ('a an and are as at be by can could did do does for from had has have how i if in into is it its me my of on or our ' +
    'say said should so tell that the their them then there these they this to us was we were what when where which who ' +
    'why will with work would you your about define explain mean').split(' ')
)

const RRF_K = 60
// Below this, the best match is about something else. Kept low because the tutor also checks relevance.
const MIN_SIMILARITY = 0.2
const MIN_KEYWORD_MATCH = 0.6

export const tokenize = (text) =>
  (text.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || [])
    .filter((word) => !STOP_WORDS.has(word))
    .map((word) => (word.length > 3 ? word.replace(/(?<!s)s$/, '') : word))

const dot = (a, b) => {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i]
  return sum
}

// BM25 keyword scores: finds exact terms that meaning-based search can miss
const keywordScores = (queryTokens, chunks) => {
  const docs = chunks.map((chunk) => tokenize(chunk.text))
  const averageLength = docs.reduce((sum, doc) => sum + doc.length, 0) / docs.length || 1
  const scores = new Array(chunks.length).fill(0)

  for (const term of new Set(queryTokens)) {
    const counts = docs.map((doc) => doc.reduce((n, word) => n + (word === term), 0))
    const matches = counts.filter(Boolean).length
    if (!matches) continue
    const idf = Math.log(1 + (docs.length - matches + 0.5) / (matches + 0.5))
    counts.forEach((count, i) => {
      scores[i] += (idf * count * 2.2) / (count + 1.2 * (0.25 + (0.75 * docs[i].length) / averageLength))
    })
  }
  return scores
}

const rankOf = (scores) => {
  const order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a])
  const ranks = []
  order.forEach((index, rank) => (ranks[index] = rank))
  return ranks
}

// Hybrid search: merges the keyword and meaning rankings (reciprocal rank fusion).
// Returns nothing when no passage is relevant, so the tutor doesn't guess.
export const rankChunks = (query, queryVector, chunks, limit = 5) => {
  if (!chunks.length) return []

  const queryTokens = [...new Set(tokenize(query))]
  const keywords = keywordScores(queryTokens, chunks)
  const similarities = chunks.map((chunk) => dot(queryVector, chunk.vector))
  const keywordRanks = rankOf(keywords)
  const similarityRanks = rankOf(similarities)

  const coversQuery = (chunk) => {
    const words = new Set(tokenize(chunk.text))
    return queryTokens.length > 0 && queryTokens.filter((t) => words.has(t)).length / queryTokens.length >= MIN_KEYWORD_MATCH
  }
  if (Math.max(...similarities) < MIN_SIMILARITY && !chunks.some(coversQuery)) return []

  return chunks
    .map((chunk, i) => ({
      chunk,
      similarity: similarities[i],
      score: 1 / (RRF_K + similarityRanks[i]) + (keywords[i] > 0 ? 1 / (RRF_K + keywordRanks[i]) : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ chunk, similarity }) => ({
      docName: chunk.docName,
      location: chunk.location,
      text: chunk.text,
      similarity,
    }))
}
