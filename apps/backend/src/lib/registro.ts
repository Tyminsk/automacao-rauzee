/**
 * Configuração de logs (pino). Campos sensíveis são substituídos por
 * "[PROTEGIDO]" antes de qualquer saída.
 */
import type { LoggerOptions } from 'pino';
import { pino } from 'pino';
import type { Ambiente } from '../config/ambiente.js';

const CAMPOS_SENSIVEIS = ['cpf', 'cpfCifrado', 'senha', 'password', 'token', 'chave', 'documento', 'rg'];

export const CAMINHOS_PROTEGIDOS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  ...CAMPOS_SENSIVEIS,
  ...CAMPOS_SENSIVEIS.map((campo) => `*.${campo}`),
  ...CAMPOS_SENSIVEIS.map((campo) => `*.*.${campo}`),
];

export function opcoesDeLog(env: Ambiente): LoggerOptions {
  const opcoes: LoggerOptions = {
    level: env.LOG_NIVEL,
    redact: { paths: CAMINHOS_PROTEGIDOS, censor: '[PROTEGIDO]' },
  };
  if (env.NODE_ENV === 'development') {
    opcoes.transport = {
      target: 'pino-pretty',
      options: { translateTime: 'SYS:HH:MM:ss', ignore: 'pid,hostname' },
    };
  }
  return opcoes;
}

export function criarRegistrador(env: Ambiente, nome: string) {
  return pino({ ...opcoesDeLog(env), name: nome });
}

export type Registrador = ReturnType<typeof criarRegistrador>;

/**
 * Para erros que se repetem a cada tentativa de reconexão (ex.: fila BullMQ com o Redis fora):
 * registra cada mensagem distinta no máximo uma vez por intervalo.
 */
export function registrarErroComIntervalo(registro: Registrador, mensagem: string, intervaloMs = 60_000) {
  const ultimoRegistro = new Map<string, number>();
  return (erro: Error): void => {
    const agora = Date.now();
    if (agora - (ultimoRegistro.get(erro.message) ?? 0) < intervaloMs) return;
    ultimoRegistro.set(erro.message, agora);
    registro.error({ err: erro }, mensagem);
  };
}
