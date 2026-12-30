import { defineConfig } from 'vite'

export default defineConfig({
  base: '/lazgi-hands/',
  worker: { format: 'es' },
  build: {
    outDir: 'dist'
  }
})
