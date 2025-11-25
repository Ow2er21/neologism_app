import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Слушать на всех интерфейсах (IPv4 и IPv6)
      port: 5173,
      strictPort: false,
      hmr: {
      overlay: true,
    },
  },
  preview: {
    host: '0.0.0.0', // То же для preview сервера
    port: 4173,
    strictPort: false,
  },
})

