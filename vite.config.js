import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Local dev API proxy: handles /api/groq and /api/deepseek the same way the
// Vercel serverless functions in /api do, so the app works with `npm run dev`
// without needing a separate server on port 3001 (or `vercel dev`).
const apiDevServer = () => {
  const upstreams = {
    '/api/groq': 'https://api.groq.com/openai/v1/chat/completions',
    '/api/deepseek': 'https://api.deepseek.com/chat/completions',
  }

  return {
    name: 'api-dev-server',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url || '').split('?')[0]
        const target = upstreams[path]
        if (!target) return next()

        if (req.method === 'OPTIONS') {
          res.statusCode = 200
          return res.end()
        }
        if (req.method !== 'POST') return next()

        const sendJson = (status, payload) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(payload))
        }

        const authHeader = req.headers['authorization']
        if (!authHeader) {
          return sendJson(401, { error: 'Authorization header required' })
        }

        try {
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const body = Buffer.concat(chunks).toString('utf-8')

          const upstream = await fetch(target, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: authHeader,
            },
            body,
          })

          const text = await upstream.text()
          res.statusCode = upstream.status
          res.setHeader('Content-Type', 'application/json')
          res.end(text)
        } catch (error) {
          sendJson(500, { error: 'Dev API proxy error', message: error.message })
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiDevServer()],
})
