import * as ort from 'onnxruntime-web/wasm'
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import { createEmbedder } from './embedder.js'

const MODEL_PATH = '/models/all-MiniLM-L6-v2'

let embedderPromise

const download = async (file) => {
  const response = await fetch(`${MODEL_PATH}/${file}`)
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`)
  return response
}

const loadEmbedder = async () => {
  ort.env.wasm.wasmPaths = { wasm: wasmUrl }
  ort.env.wasm.numThreads = 1
  const [model, vocab] = await Promise.all([
    download('model_quantized.onnx').then((response) => response.arrayBuffer()),
    download('vocab.txt').then((response) => response.text()),
  ])
  return createEmbedder(ort, new Uint8Array(model), vocab)
}

export const embedTexts = async (texts, onProgress) => {
  embedderPromise ??= loadEmbedder().catch((error) => {
    embedderPromise = null
    throw new Error('Could not load the search model. Check your internet connection and try again.', { cause: error })
  })
  return (await embedderPromise)(texts, onProgress)
}
