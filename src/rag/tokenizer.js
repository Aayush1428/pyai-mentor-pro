const MAX_TOKENS = 256
const MAX_WORD_LENGTH = 100
// Punctuation, symbols and Chinese characters each become a word of their own
const SINGLE_CHARACTER = /([\p{P}$+<=>^`|~]|[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff])/gu

const splitWords = (text) =>
  text
    .replace(/[\p{Cc}\p{Cf}\ufffd]/gu, (char) => (/\s/.test(char) ? ' ' : ''))
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .replace(SINGLE_CHARACTER, ' $1 ')
    .split(/\s+/)
    .filter(Boolean)

// WordPiece tokenizer for the uncased BERT vocabulary that the embedding model uses
export const createTokenizer = (vocabText) => {
  const vocab = new Map(vocabText.split('\n').map((token, id) => [token.trim(), id]))
  const [unknown, start, end] = ['[UNK]', '[CLS]', '[SEP]'].map((token) => vocab.get(token))

  const splitWord = (word) => {
    const characters = [...word]
    if (characters.length > MAX_WORD_LENGTH) return [unknown]
    const ids = []
    for (let from = 0; from < characters.length; ) {
      let to = characters.length
      let id
      for (; to > from; to--) {
        id = vocab.get((from ? '##' : '') + characters.slice(from, to).join(''))
        if (id !== undefined) break
      }
      if (id === undefined) return [unknown]
      ids.push(id)
      from = to
    }
    return ids
  }

  return (text) => [start, ...splitWords(text).flatMap(splitWord).slice(0, MAX_TOKENS - 2), end]
}
