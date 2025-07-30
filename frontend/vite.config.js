import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react()],
  server: {
    port: 5173, // Explicitly set port to match README
    open: true, // Automatically open in browser on start
    historyApiFallback: true,
  },
})
