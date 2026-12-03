import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defaultClientConditions, defineConfig } from 'vite';

const API_ALVO = process.env.VITE_API_ALVO ?? 'http://127.0.0.1:3333';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Usa o código-fonte TypeScript do pacote @rauzee/shared (sem build prévio).
    conditions: ['@rauzee/source', ...defaultClientConditions],
  },
  server: {
    port: 5173,
    strictPort: true,
    // Em desenvolvimento, /api é encaminhado para o backend (evita CORS e URLs fixas no código).
    proxy: {
      '/api': { target: API_ALVO, changeOrigin: false },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': { target: API_ALVO, changeOrigin: false },
    },
  },
});
