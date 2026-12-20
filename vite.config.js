import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** Heavy file-preview and WebGL libraries, each in its own lazy chunk. */
const VENDOR_CHUNKS = [
  ['docx-preview', 'node_modules/docx-preview/'],
  ['pptx-preview', 'node_modules/pptx-preview/'],
  ['read-excel-file', 'node_modules/read-excel-file/'],
  ['ogl', 'node_modules/ogl/'],
]

function manualChunks(id) {
  if (!id.includes('node_modules')) return undefined

  for (const [name, marker] of VENDOR_CHUNKS) {
    if (id.includes(marker)) return name
  }

  return undefined
}

export default defineConfig({
  plugins: [react()],
  // Relative asset paths work on the web and inside chrome-extension://<id>/index.html.
  base: './',
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks,
      },
    },
  },
})
