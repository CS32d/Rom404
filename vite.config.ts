import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/Rom404/' : '/',
  plugins: [react()],
  server: { host: true, port: 5173, strictPort: false },
  preview: { host: true, port: 4173, strictPort: false },
  build: { target: 'es2020', chunkSizeWarningLimit: 1600 },
});
