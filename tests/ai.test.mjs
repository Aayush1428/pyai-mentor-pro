import test from 'node:test'
import assert from 'node:assert/strict'
import { callAI, callAIRaw, testGroqConnection } from '../src/utils/ai.js'

test('Groq key test reports provider and proxy errors with their HTTP status', async (t) => {
  const originalFetch = globalThis.fetch
  t.after(() => { globalThis.fetch = originalFetch })

  globalThis.fetch = async () => new Response(
    JSON.stringify({ error: { message: 'Invalid API Key' } }),
    { status: 401 },
  )
  assert.deepEqual(await testGroqConnection('gsk_dummy'), {
    success: false,
    message: 'Invalid API Key (HTTP 401)',
  })

  globalThis.fetch = async () => new Response(
    JSON.stringify({ error: 'Proxy unavailable' }),
    { status: 503 },
  )
  assert.deepEqual(await testGroqConnection('gsk_dummy'), {
    success: false,
    message: 'Proxy unavailable (HTTP 503)',
  })
})

test('AI requests use the backup Groq key only when the main key fails', async (t) => {
  const { fetch: originalFetch, localStorage: originalStorage } = globalThis
  const originalWarn = console.warn
  const setStorage = (value) =>
    Object.defineProperty(globalThis, 'localStorage', { value, configurable: true, writable: true })
  t.after(() => {
    globalThis.fetch = originalFetch
    console.warn = originalWarn
    setStorage(originalStorage)
  })
  console.warn = () => {}

  let settings
  let used
  setStorage({ getItem: () => JSON.stringify(settings) })
  globalThis.fetch = async (_url, { headers }) => {
    const key = headers.Authorization.replace('Bearer ', '')
    used.push(key)
    return key === 'bad'
      ? new Response(JSON.stringify({ error: { message: 'Invalid API Key' } }), { status: 401 })
      : new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }))
  }

  settings = { groqKey: 'good', groqBackupKey: 'backup' }
  used = []
  assert.deepEqual(await callAI('s', 'u'), { ok: true })
  assert.deepEqual(used, ['good'])

  settings = { groqKey: 'bad', groqBackupKey: 'backup' }
  used = []
  assert.equal(await callAIRaw('s', 'u'), '{"ok":true}')
  assert.deepEqual(used, ['bad', 'backup'])

  settings = { groqKey: 'bad', groqBackupKey: 'bad' }
  used = []
  await assert.rejects(callAI('s', 'u'), /Invalid API Key \(HTTP 401\)/)
  assert.deepEqual(used, ['bad'])

  settings = { deepseekKey: 'old' }
  await assert.rejects(callAI('s', 'u'), /NO_API_KEY/)
})
