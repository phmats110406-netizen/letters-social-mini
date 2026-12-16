import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/letters-social-mini/',
  plugins: [react()],
})
