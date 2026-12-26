import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

// Content-Security-Policy, injected into the production HTML only (the dev server needs inline scripts for HMR).
// GitHub Pages cannot send HTTP headers, so this is delivered as a <meta> tag; frame-ancestors is not supported there.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "font-src 'self' data:",
  // Search providers are public HTTPS APIs; Ollama (AI Mode) runs on the user's own machine.
  "connect-src 'self' https: http://localhost:* http://127.0.0.1:*",
  "media-src 'self' https: blob:",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https:",
].join('; ')

function cspPlugin(): Plugin {
  return {
    name: 'dhurta-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`)
    },
  }
}

export default defineConfig({
  plugins: [tailwindcss(), react(), cspPlugin()],
  server: { port: 5500 },
  base: '/',
})
