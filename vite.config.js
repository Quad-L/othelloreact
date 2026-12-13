import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // 画面のテストで document などを使えるように、jsdom（ブラウザのまね）で動かす
    environment: 'jsdom',
  },
})
