/**
 * Cliente HTTP da API da Central. Em desenvolvimento, `/api` é encaminhado pelo Vite ao backend.
 */
import type {
  ConfiguracoesPublicas,
  Paginado,
  PropostaResumo,
  RespostaErro,
  RespostaSaude,
  ResumoDashboard,
} from '@rauzee/shared';

export class ErroApi extends Error {
  constructor(
    mensagem: string,
    readonly status: number,
    readonly codigo?: string,
  ) {
    super(mensagem);
    this.name = 'ErroApi';
  }
}

/** Sem resposta neste prazo, a requisição é cancelada e a tela mostra erro (em vez de carregar para sempre). */
const TEMPO_LIMITE_MS = 10_000;

async function obter<T>(caminho: string): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(caminho, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    });
  } catch (erro) {
    if (erro instanceof DOMException && erro.name === 'TimeoutError') {
      throw new ErroApi('A API demorou demais para responder.', 0, 'TEMPO_ESGOTADO');
    }
    throw new ErroApi('Não foi possível conectar à API.', 0);
  }

  if (!resposta.ok) {
    const corpo = (await resposta.json().catch(() => null)) as RespostaErro | null;
    throw new ErroApi(corpo?.erro ?? 'A API não respondeu corretamente.', resposta.status, corpo?.codigo);
  }
  return (await resposta.json()) as T;
}

export const api = {
  saude: () => obter<RespostaSaude>('/api/saude'),
  resumoDashboard: () => obter<ResumoDashboard>('/api/v1/dashboard/resumo'),
  propostas: (pagina: number, limite: number) =>
    obter<Paginado<PropostaResumo>>(`/api/v1/propostas?pagina=${pagina}&limite=${limite}`),
  configuracoes: () => obter<ConfiguracoesPublicas>('/api/v1/configuracoes'),
};
