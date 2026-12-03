/**
 * Processador da fila `cadastro-rauzee`.
 *
 * Nesta etapa (estrutura inicial) o processador:
 *  1. localiza a proposta e registra a execução;
 *  2. aplica a TRAVA DE APROVAÇÃO HUMANA (proposta precisa estar `aprovada` com aprovador registrado);
 *  3. encerra com erro explícito, pois o fluxo de cadastro ainda não foi implementado.
 *
 * Não há integração simulada: nada é enviado à Rauzee até o fluxo real ser implementado e validado.
 */
import { UnrecoverableError, type Job } from 'bullmq';
import { eq } from 'drizzle-orm';
import type { JobCadastroRauzee } from '@rauzee/shared';
import type { Banco } from '../../infra/banco/cliente.js';
import { execucoesAutomacao, propostas } from '../../infra/banco/schema.js';
import type { Registrador } from '../../lib/registro.js';
import { registrarOperacao } from '../auditoria/historico.js';

const ATOR_SISTEMA = 'sistema:worker-automacao';

export class ErroAprovacaoAusente extends UnrecoverableError {
  constructor() {
    super('Cadastro bloqueado: a proposta não possui aprovação humana registrada.');
    this.name = 'ErroAprovacaoAusente';
  }
}

export function criarProcessadorCadastro(db: Banco, registro: Registrador) {
  return async function processarCadastro(job: Job<JobCadastroRauzee>): Promise<void> {
    const { propostaId } = job.data;
    const tentativa = job.attemptsMade + 1;
    const log = registro.child({ jobId: job.id, propostaId });

    const proposta = await db.query.propostas.findFirst({
      where: eq(propostas.id, propostaId),
      columns: { id: true, status: true, aprovadaPor: true, aprovadaEm: true },
    });

    if (!proposta) {
      const erro = new UnrecoverableError('Proposta não encontrada.');
      await registrarOperacao(db, {
        tipo: 'automacao.cadastro.falhou',
        nivel: 'erro',
        mensagem: erro.message,
        ator: ATOR_SISTEMA,
        detalhes: { jobId: job.id, propostaIdInformado: propostaId, tentativa },
      });
      log.error('Job de cadastro recebido para proposta inexistente');
      throw erro;
    }

    const [execucao] = await db
      .insert(execucoesAutomacao)
      .values({ propostaId, jobId: String(job.id), status: 'em_execucao', tentativa, iniciadaEm: new Date() })
      .returning({ id: execucoesAutomacao.id });

    const finalizarComFalha = async (erro: Error): Promise<never> => {
      if (execucao) {
        await db
          .update(execucoesAutomacao)
          .set({ status: 'falhou', erro: erro.message, finalizadaEm: new Date() })
          .where(eq(execucoesAutomacao.id, execucao.id));
      }
      await registrarOperacao(db, {
        tipo: 'automacao.cadastro.falhou',
        nivel: 'erro',
        mensagem: erro.message,
        ator: ATOR_SISTEMA,
        propostaId,
        detalhes: { jobId: job.id, tentativa, erro: erro.name },
      });
      log.error({ err: erro }, 'Execução de cadastro falhou');
      throw erro;
    };

    // TRAVA DE APROVAÇÃO HUMANA — nunca remover nem contornar.
    if (proposta.status !== 'aprovada' || !proposta.aprovadaPor || !proposta.aprovadaEm) {
      return finalizarComFalha(new ErroAprovacaoAusente());
    }

    // Próxima etapa: executar o fluxo real (login -> nova proposta -> preenchimento -> conferência
    // da tela -> confirmação), capturar a referência retornada pela Rauzee e marcar como `cadastrada`.
    return finalizarComFalha(new UnrecoverableError('Fluxo de cadastro na Rauzee ainda não implementado.'));
  };
}
