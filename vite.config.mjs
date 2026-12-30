import {defineConfig} from 'vite'
export default defineConfig({
  build: {
    outDir: 'frontend/generated',
    emptyOutDir: false,
    lib: {entry: 'graphics/webgl.js', formats: ['es'], fileName: () => 'webgl.js'}
  }
})
