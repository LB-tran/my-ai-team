import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const appDir = fileURLToPath(new URL('.', import.meta.url));
const srcDir = fileURLToPath(new URL('../src', import.meta.url));
const outDir = fileURLToPath(new URL('../dist/client', import.meta.url));

export default defineConfig({
  root: appDir,
  plugins: [react()],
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
    // Không nhúng phông hay hình thành địa chỉ data: (CSP font-src 'self' sẽ chặn).
    assetsInlineLimit: 0,
  },
  server: {
    port: 5173,
    proxy: {
      // Giữ nguyên Host để máy chủ kiểm cùng nguồn (ARCHITECTURE.md mục 6.4).
      '/api': { target: 'http://localhost:3004', changeOrigin: false },
    },
  },
});
