import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

// The version of the app, read from package.json, so the footer changes by itself with each release.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vite writes the value in place of __APP_VERSION__ when it builds (and when the tests run).
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },  
})
