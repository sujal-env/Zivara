import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'esnext',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-core':  ['react', 'react-dom'],
          'react-router': ['react-router-dom'],
          'query':       ['@tanstack/react-query'],
          'motion':      ['framer-motion'],
          'swiper':      ['swiper'],
          'forms':       ['react-hook-form'],
          'utils':       ['axios', 'react-hot-toast', 'react-helmet-async'],
        },
      },
    },
  },
});
