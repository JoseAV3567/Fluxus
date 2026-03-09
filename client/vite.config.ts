import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5713,
    host: '0.0.0.0', // Permite conexiones externas
    proxy: {
      // Magia aquí: Todo lo que empiece con /media se va al backend
      '/media': {
        target: 'http://localhost:8000', // <-- ¡OJO! Cambia esto por la URL real de tu backend (Django/API)
        changeOrigin: true,
      },
    }
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    'import.meta.env.VITE_BASENAME': JSON.stringify(process.env.VITE_BASENAME || ''),
  }
})