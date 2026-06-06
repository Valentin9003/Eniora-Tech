import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // expose on the local network (open the "Network" URL on your phone)
    port: 5173,
    open: true,
  },
  preview: {
    host: true,
    port: 4173,
  },
})
