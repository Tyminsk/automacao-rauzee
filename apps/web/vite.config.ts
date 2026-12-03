import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defaultClientConditions, defineConfig, loadEnv } from 'vite';

/**
 * Para onde o Vite encaminha `/api`. Lê API_HOST/API_PORTA do MESMO .env da raiz usado pelo
 * backend, para os dois nunca ficarem dessincronizados. VITE_API_ALVO (no shell) tem prioridade.
 *
 * O .env é lido só aqui, no servidor do Vite: nada dele vai para o código do navegador
 * (só variáveis com prefixo VITE_ na pasta apps/web chegariam ao navegador).
 */
function alvoDaApi(modo: string): string {
  const raiz = fileURLToPath(new URL('../..', import.meta.url));
  const env = loadEnv(modo, raiz, '');
  if (process.env.VITE_API_ALVO) return process.env.VITE_API_ALVO;
  // Se a API escuta em todas as interfaces, o proxy acessa pela máquina local.
  const host = !env.API_HOST || ['0.0.0.0', '::'].includes(env.API_HOST) ? '127.0.0.1' : env.API_HOST;
  return `http://${host}:${env.API_PORTA || '3333'}`;
}

export default defineConfig(({ mode }) => {
  const proxy = { '/api': { target: alvoDaApi(mode), changeOrigin: false } };
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      // Usa o código-fonte TypeScript do pacote @rauzee/shared (sem build prévio).
      conditions: ['@rauzee/source', ...defaultClientConditions],
    },
    server: {
      port: 5173,
      strictPort: true,
      // Em desenvolvimento, /api é encaminhado para o backend (evita CORS e URLs fixas no código).
      proxy,
    },
    preview: {
      port: 4173,
      proxy,
    },
  };
});
