import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/assets/erpnext_ui/frontend/',
  plugins: [
    vue(),
    Icons({
      compiler: 'vue3',
      customizations: {
        transform(svg) {
          return svg.replace(/^<svg /, '<svg class="icon" ')
        },
      },
      collections: {
        lucide: () => import('@iconify-json/lucide/icons.json').then(m => m.default),
      }
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: '../erpnext_ui/public/frontend',
    emptyOutDir: true,
    target: 'es2015',
    rollupOptions: {
      output: {
        manualChunks: {
          'frappe-ui': ['frappe-ui'],
          'apexcharts': ['apexcharts', 'vue3-apexcharts'],
        },
      },
    },
  },
  optimizeDeps: {
    include: ['engine.io-client'],
    exclude: ['frappe-ui'],
  },
  server: {
    port: 8080,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
      '/assets': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
