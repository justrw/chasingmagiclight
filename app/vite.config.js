import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Served as a sub-path of the Grav site at https://www.chasingmagiclight.com/app
  base: '/app/',
  plugins: [react()],
})
