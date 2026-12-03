/**
 * Montagem da aplicação HTTP (Fastify). Cada módulo registra suas próprias rotas.
 */
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import Fastify, { type FastifyBaseLogger, type FastifyInstance } from 'fastify';
import type { Redis } from 'ioredis';
import type pg from 'pg';
import { ZodError } from 'zod';
import type { RespostaErro } from '@rauzee/shared';
import type { Ambiente } from './config/ambiente.js';
import type { Banco } from './infra/banco/cliente.js';
import type { FilaCadastro } from './infra/fila/filas.js';
import type { Registrador } from './lib/registro.js';
import { rotasConfiguracoes } from './modulos/configuracoes/rotas.js';
import { rotasDashboard } from './modulos/dashboard/rotas.js';
import { rotasPropostas } from './modulos/propostas/rotas.js';
import { rotasSaude } from './modulos/saude/rotas.js';

export interface Dependencias {
  env: Ambiente;
  /** Logger único do processo (Fastify, PostgreSQL e Redis escrevem no mesmo lugar). */
  registro: Registrador;
  db: Banco;
  pool: pg.Pool;
  redis: Redis;
  filaCadastro: FilaCadastro;
}

declare module 'fastify' {
  interface FastifyInstance {
    deps: Dependencias;
  }
}

export async function criarApp(deps: Dependencias): Promise<FastifyInstance> {
  const app = Fastify({
    loggerInstance: deps.registro as FastifyBaseLogger,
    bodyLimit: 1024 * 1024,
    requestIdHeader: 'x-request-id',
  });

  app.decorate('deps', deps);

  await app.register(helmet);
  await app.register(cors, { origin: deps.env.WEB_ORIGEM });

  app.setErrorHandler((erro, requisicao, resposta) => {
    if (erro instanceof ZodError) {
      const corpo: RespostaErro = { erro: 'Parâmetros inválidos.', codigo: 'VALIDACAO', requisicaoId: requisicao.id };
      return resposta.status(400).send(corpo);
    }
    const status = (erro as { statusCode?: number }).statusCode ?? 500;
    // O erro completo vai para o log (com campos sensíveis mascarados); o cliente recebe mensagem genérica.
    requisicao.log.error({ err: erro }, 'Erro ao processar requisição');
    const corpo: RespostaErro = {
      erro: status >= 500 ? 'Erro interno. Consulte o identificador da requisição nos logs.' : (erro as Error).message,
      codigo: status >= 500 ? 'ERRO_INTERNO' : 'REQUISICAO_INVALIDA',
      requisicaoId: requisicao.id,
    };
    return resposta.status(status).send(corpo);
  });

  app.setNotFoundHandler((requisicao, resposta) => {
    const corpo: RespostaErro = { erro: 'Rota não encontrada.', codigo: 'NAO_ENCONTRADO', requisicaoId: requisicao.id };
    return resposta.status(404).send(corpo);
  });

  await app.register(rotasSaude);
  await app.register(rotasDashboard);
  await app.register(rotasPropostas);
  await app.register(rotasConfiguracoes);

  return app;
}
