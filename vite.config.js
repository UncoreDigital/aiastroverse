import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('react-router') || /node_modules[\\/]react[\\/]/.test(id)) {
              return 'vendor-react';
            }
            if (id.includes('@supabase')) {
              return 'vendor-supabase';
            }
            if (id.includes('astronomy-engine')) {
              return 'vendor-astronomy';
            }
            if (id.includes('tz-lookup')) {
              return 'vendor-tz';
            }
            return undefined;
          }
          if (id.includes('src/i18n/readings/tarot')) {
            return 'i18n-tarot';
          }
          if (id.includes('src/i18n/locales/gu.js')) {
            return 'locale-gu';
          }
          if (id.includes('src/i18n/locales/hi.js')) {
            return 'locale-hi';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    testTimeout: 15000,
    css: false,
  },
});
