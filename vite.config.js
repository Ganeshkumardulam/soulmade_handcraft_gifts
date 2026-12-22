import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // The Three.js hero scene is lazy-loaded in its own chunk after first paint.
    chunkSizeWarningLimit: 1100,
  },
});
