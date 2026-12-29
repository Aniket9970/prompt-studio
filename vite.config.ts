import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-clerk': ['@clerk/react'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-motion': ['motion', 'lenis'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});

