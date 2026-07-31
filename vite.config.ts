import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset URLs so one build works from the dev server, `vite preview`,
  // and the GitHub Pages project subpath (/JPMC-Verrdict/) alike.
  base: './',
})
