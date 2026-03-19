import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // Нужно, чтобы можно было импортировать изображения,
      // которые лежат в папке проекта на уровень выше `frontend`.
      allow: ['..'],
    },
  },
})
