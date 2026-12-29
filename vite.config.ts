import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { blogPosts } from './vite.blog.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [blogPosts(), react()],
})
