import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { viteSourceLocator } from '@metagptx/vite-plugin-source-locator'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [viteSourceLocator({ prefix: 'mgx' }), react()],

  // Configuración de Vitest para testing
  test: {
    // Usar jsdom como entorno de pruebas (simula el navegador)
    environment: 'jsdom',

    // Archivos de setup
    setupFiles: ['./src/__tests__/setup.js'],

    // Cobertura de código
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
      ],
    },

    // Globales (para no tener que importar describe, it, expect)
    globals: true,
  },

  // Aliases para imports más limpios
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
