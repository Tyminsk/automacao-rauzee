import type { FastifyInstance } from 'fastify';
import { FILAS, type ConfiguracoesPublicas } from '@rauzee/shared';

/**
 * Expõe SOMENTE configurações não sensíveis. Credenciais aparecem apenas como
 * "configuradas: sim/não" — o valor nunca sai do servidor.
 */
export async function rotasConfiguracoes(app: FastifyInstance): Promise<void> {
  app.get('/api/v1/configuracoes', async (): Promise<ConfiguracoesPublicas> => {
    const { env } = app.deps;
    return {
      ambiente: env.NODE_ENV,
      rauzee: {
        url: env.RAUZEE_URL,
        credenciaisConfiguradas: Boolean(env.RAUZEE_EMAIL && env.RAUZEE_PASSWORD),
      },
      automacao: {
        headless: env.PLAYWRIGHT_HEADLESS,
        timeoutMs: env.PLAYWRIGHT_TIMEOUT_MS,
        aprovacaoHumanaObrigatoria: true,
      },
      filas: {
        cadastro: FILAS.cadastroRauzee,
        extracao: FILAS.extracaoDocumentos,
      },
      protecaoDados: {
        criptografiaCpf: 'AES-256-GCM + índice HMAC-SHA256',
        mascaramentoLogs: true,
      },
    };
  });
}
