import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // relative asset paths so the built SPA works at any subpath
  // (GitHub Pages /solar/, or proxied under theunicornlabs.com/solar/)
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 4504, strictPort: true },
})
