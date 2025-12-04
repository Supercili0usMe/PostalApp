import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Настройка сервера для работы внутри Docker контейнера
  server: {
    host: '0.0.0.0', // Важно для Docker: позволяет контейнеру слушать все внешние интерфейсы
    port: 3000,
    watch: {
        usePolling: true, // Часто необходимо для корректной работы hot-reload в Docker-volume
    }
  },
  // Настройка preview сервера для production
  preview: {
    host: '0.0.0.0',
    port: 3000
  }
});