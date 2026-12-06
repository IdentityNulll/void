import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // One page, one bundle: React, GSAP and Framer Motion arrive together on purpose.
  build: { chunkSizeWarningLimit: 700 },
})
