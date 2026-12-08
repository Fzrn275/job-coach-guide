import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development, calls to /api are passed to the backend on port 4000,
// so the frontend and backend feel like one website.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
