import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const appDir = fileURLToPath(new URL('.', import.meta.url));
const srcDir = fileURLToPath(new URL('../src', import.meta.url));
const outDir = fileURLToPath(new URL('../dist/client', import.meta.url));

export default defineConfig({
  root: appDir,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@app': appDir.replace(/[\\/]$/, ''),
      '@': srcDir,
    },
  },
  build: {
    outDir,
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: false },
    },
  },
});
