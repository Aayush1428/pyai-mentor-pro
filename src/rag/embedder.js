import { createTokenizer } from './tokenizer.js'

const BATCH_SIZE = 8

const toTensor = (ort, rows, width) => {
  const data = new BigInt64Array(rows.length * width)
  rows.forEach((row, r) => row.forEach((value, c) => (data[r * width + c] = BigInt(value))))
  return new ort.Tensor('int64', data, [rows.length, width])
}

// Averages the token vectors of each text, then scales the result to length 1
const poolVectors = ({ data, dims }, tokenRows) => {
  const [, width, size] = dims
  return tokenRows.map((tokens, row) => {
    const vector = new Float32Array(size)
    for (let t = 0; t < tokens.length; t++) {
      const offset = (row * width + t) * size
      for (let i = 0; i < size; i++) vector[i] += data[offset + i]
    }
    const length = Math.hypot(...vector) || 1
    return vector.map((value) => value / length)
  })
}

export const createEmbedder = async (ort, modelBytes, vocabText) => {
  const tokenize = createTokenizer(vocabText)
  const session = await ort.InferenceSession.create(modelBytes, { executionProviders: ['wasm'] })

  return async (texts, onProgress) => {
    const vectors = []
    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      const rows = texts.slice(i, i + BATCH_SIZE).map(tokenize)
      const width = Math.max(...rows.map((row) => row.length))
      const output = await session.run({
        input_ids: toTensor(ort, rows, width),
        attention_mask: toTensor(ort, rows.map((row) => row.map(() => 1)), width),
        token_type_ids: toTensor(ort, rows.map(() => []), width),
      })
      vectors.push(...poolVectors(output[session.outputNames[0]], rows))
      onProgress?.(vectors.length, texts.length)
      // Let the page update between batches
      await new Promise((resolve) => setTimeout(resolve))
    }
    return vectors
  }
}
