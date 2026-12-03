import {
  AlertTriangle,
  BadgeCheck,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileUp,
  Landmark,
  Plus,
  ScanText,
  Server,
  UserCheck,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { ROTULO_STATUS_ANALISE, STATUS_ANALISE_BANCARIA, type EstadoServico } from '@rauzee/shared';
import { ROTAS } from '../../app/rotas';
import { BotaoLink } from '../../componentes/ui/BotaoLink';
import { CabecalhoPagina } from '../../componentes/ui/CabecalhoPagina';
import { Cartao } from '../../componentes/ui/Cartao';
import { EstadoVazio } from '../../componentes/ui/EstadoVazio';
import { Selo } from '../../componentes/ui/Selo';
import { useResumoDashboard, useSaude } from '../../servicos/consultas';

interface Indicador {
  rotulo: string;
  dica: string;
  icone: LucideIcon;
  cor: string;
  valor: number | undefined;
}

function CartaoIndicador({ indicador, carregando, erro }: { indicador: Indicador; carregando: boolean; erro: boolean }) {
  const Icone = indicador.icone;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{indicador.rotulo}</p>
        <div className={`flex size-9 items-center justify-center rounded-lg ${indicador.cor}`}>
          <Icone className="size-5" aria-hidden />
        </div>
      </div>
      {carregando ? (
        <div className="mt-3 h-8 w-16 animate-pulse rounded bg-slate-100" />
      ) : (
        <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">
          {erro || indicador.valor === undefined ? '—' : indicador.valor}
        </p>
      )}
      <p className="mt-1 text-xs text-slate-500">{erro ? 'Não foi possível carregar.' : indicador.dica}</p>
    </div>
  );
}

const ETAPAS_FLUXO = [
  {
    icone: FileUp,
    titulo: 'Importação',
    descricao: 'Prints do WhatsApp, PDFs e capturas dos sistemas bancários.',
    destaque: false,
  },
  {
    icone: ScanText,
    titulo: 'Leitura por IA',
    descricao: 'Organiza dados do cliente e resultados por banco. Nada é presumido.',
    destaque: false,
  },
  {
    icone: UserCheck,
    titulo: 'Conferência humana',
    descricao: 'Um responsável revisa, corrige e aprova a proposta.',
    destaque: true,
  },
  {
    icone: Bot,
    titulo: 'Cadastro na Rauzee',
    descricao: 'Executado pela automação somente após a aprovação.',
    destaque: false,
  },
];

function FluxoTrabalho() {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {ETAPAS_FLUXO.map((etapa, indice) => {
        const Icone = etapa.icone;
        return (
          <li
            key={etapa.titulo}
            className={`relative rounded-xl border p-4 ${
              etapa.destaque ? 'border-destaque-200 bg-destaque-50/60' : 'border-slate-200 bg-slate-50/60'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold ${
                  etapa.destaque ? 'bg-destaque-500 text-white' : 'bg-marca-600 text-white'
                }`}
              >
                {indice + 1}
              </span>
              <Icone className={`size-4 ${etapa.destaque ? 'text-destaque-600' : 'text-marca-600'}`} aria-hidden />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">{etapa.titulo}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{etapa.descricao}</p>
            {etapa.destaque && (
              <div className="mt-3">
                <Selo tom="destaque">Obrigatória</Selo>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function LinhaServico({ icone: Icone, nome, estado, detalhe }: { icone: LucideIcon; nome: string; estado: EstadoServico | 'desconhecido'; detalhe?: string }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <Icone className="size-4" aria-hidden />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-800">{nome}</p>
          {detalhe && <p className="text-xs text-slate-500">{detalhe}</p>}
        </div>
      </div>
      {estado === 'operacional' && <Selo tom="sucesso" ponto>Operacional</Selo>}
      {estado === 'indisponivel' && <Selo tom="perigo" ponto>Indisponível</Selo>}
      {estado === 'desconhecido' && <Selo ponto>Sem resposta</Selo>}
    </li>
  );
}

function StatusServicos() {
  const { data, isError, isPending } = useSaude();
  const estado = (valor: EstadoServico | undefined) => (isPending || isError || !valor ? 'desconhecido' : valor);
  const workers = data?.servicos.workersAutomacao;
  const migracoesPendentes = data?.servicos.migracoesPendentes ?? 0;

  return (
    <>
      <ul className="divide-y divide-slate-100">
        <LinhaServico icone={Server} nome="API da Central" estado={isError ? 'indisponivel' : estado(data?.servicos.api)} />
        <LinhaServico
          icone={Database}
          nome="PostgreSQL"
          estado={estado(data?.servicos.postgres)}
          detalhe={migracoesPendentes > 0 ? 'Migrações pendentes: rode npm run db:migrar' : 'Propostas, análises e histórico'}
        />
        <LinhaServico icone={Workflow} nome="Redis / BullMQ" estado={estado(data?.servicos.redis)} detalhe="Filas de automação" />
        <LinhaServico
          icone={Bot}
          nome="Worker de automação"
          estado={workers === undefined || workers === null ? 'desconhecido' : workers > 0 ? 'operacional' : 'indisponivel'}
          detalhe={workers === undefined || workers === null ? 'Playwright' : `${workers} conectado(s) · Playwright`}
        />
      </ul>
      {data && (
        <p className="mt-4 text-xs text-slate-400">
          Verificado às {new Date(data.verificadoEm).toLocaleTimeString('pt-BR')} · versão {data.versao}
        </p>
      )}
    </>
  );
}

const COR_BARRA: Record<string, string> = {
  aprovado: 'bg-emerald-500',
  recusado: 'bg-rose-500',
  pendente: 'bg-amber-400',
};

export function PaginaDashboard() {
  const resumo = useResumoDashboard();
  const porStatus = resumo.data?.propostasPorStatus;
  const analises = resumo.data?.analisesPorStatus;
  const totalAnalises = analises ? Object.values(analises).reduce((soma, valor) => soma + valor, 0) : 0;

  const indicadores: Indicador[] = [
    {
      rotulo: 'Aguardando conferência',
      dica: 'Dados extraídos pendentes de revisão',
      icone: ClipboardCheck,
      cor: 'bg-destaque-50 text-destaque-600',
      valor: porStatus?.aguardando_conferencia,
    },
    {
      rotulo: 'Aprovadas para cadastro',
      dica: 'Prontas para a automação',
      icone: BadgeCheck,
      cor: 'bg-marca-50 text-marca-600',
      valor: porStatus?.aprovada,
    },
    {
      rotulo: 'Cadastradas na Rauzee',
      dica: 'Concluídas pela automação',
      icone: CheckCircle2,
      cor: 'bg-emerald-50 text-emerald-600',
      valor: porStatus?.cadastrada,
    },
    {
      rotulo: 'Com erro',
      dica: 'Exigem análise da equipe',
      icone: AlertTriangle,
      cor: 'bg-rose-50 text-rose-600',
      valor: porStatus?.erro,
    },
  ];

  return (
    <>
      <CabecalhoPagina
        titulo={ROTAS.dashboard.titulo}
        descricao={ROTAS.dashboard.descricao}
        acoes={
          <>
            <BotaoLink para={ROTAS.importacao.caminho} variante="contorno" icone={FileUp}>
              Importar documentos
            </BotaoLink>
            <BotaoLink para={ROTAS.novaProposta.caminho} variante="destaque" icone={Plus}>
              Nova proposta
            </BotaoLink>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicadores.map((indicador) => (
          <CartaoIndicador key={indicador.rotulo} indicador={indicador} carregando={resumo.isPending} erro={resumo.isError} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Cartao
          className="xl:col-span-2"
          titulo="Fluxo de trabalho"
          descricao="Como uma proposta percorre a Central até o cadastro na Rauzee."
        >
          <FluxoTrabalho />
        </Cartao>

        <Cartao titulo="Status dos serviços" descricao="Atualizado automaticamente a cada 15 segundos.">
          <StatusServicos />
        </Cartao>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Cartao
          className="xl:col-span-2"
          titulo="Resultados por banco"
          descricao="Cada banco tem resultado independente: aprovado, recusado ou pendente."
        >
          {resumo.isError ? (
            <EstadoVazio icone={AlertTriangle} tom="perigo" titulo="Não foi possível carregar os resultados" descricao="Verifique se a API e o PostgreSQL estão em execução." />
          ) : totalAnalises === 0 ? (
            <EstadoVazio
              icone={Landmark}
              titulo="Nenhuma análise bancária registrada"
              descricao="Os resultados aparecerão aqui assim que as primeiras propostas forem conferidas."
            />
          ) : (
            <ul className="space-y-4">
              {STATUS_ANALISE_BANCARIA.map((status) => {
                const valor = analises?.[status] ?? 0;
                const percentual = totalAnalises ? Math.round((valor / totalAnalises) * 100) : 0;
                return (
                  <li key={status}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">{ROTULO_STATUS_ANALISE[status]}</span>
                      <span className="tabular-nums text-slate-500">
                        {valor} · {percentual}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className={`h-2 rounded-full ${COR_BARRA[status]}`} style={{ width: `${percentual}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Cartao>

        <Cartao titulo="Fila de cadastro" descricao="Jobs da automação Playwright.">
          {resumo.isPending ? (
            <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
          ) : resumo.data?.fila ? (
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[
                { rotulo: 'Aguardando', valor: resumo.data.fila.aguardando },
                { rotulo: 'Em execução', valor: resumo.data.fila.emExecucao },
                { rotulo: 'Falhas', valor: resumo.data.fila.falhas },
              ].map((item) => (
                <div key={item.rotulo} className="rounded-xl bg-slate-50 px-2 py-3">
                  <dd className="text-2xl font-semibold tabular-nums text-slate-900">{item.valor}</dd>
                  <dt className="mt-0.5 text-xs text-slate-500">{item.rotulo}</dt>
                </div>
              ))}
            </dl>
          ) : (
            <EstadoVazio icone={Workflow} titulo="Fila indisponível" descricao="Sem conexão com o Redis no momento." />
          )}
        </Cartao>
      </div>
    </>
  );
}
