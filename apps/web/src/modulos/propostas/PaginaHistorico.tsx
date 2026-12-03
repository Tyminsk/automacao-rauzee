import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, Plus } from 'lucide-react';
import { useState } from 'react';
import { ROTAS } from '../../app/rotas';
import { BotaoLink } from '../../componentes/ui/BotaoLink';
import { CabecalhoPagina } from '../../componentes/ui/CabecalhoPagina';
import { Cartao } from '../../componentes/ui/Cartao';
import { EstadoVazio } from '../../componentes/ui/EstadoVazio';
import { usePropostas } from '../../servicos/consultas';
import { SeloAnaliseBancaria, SeloStatusProposta } from './SeloStatus';

const LIMITE = 20;
const formatoData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

/** Marcador de campo ainda não informado (nunca preenchemos com valor presumido). */
function Vazio() {
  return (
    <span className="font-sans text-sm font-normal text-slate-400" title="Não informado">
      —
    </span>
  );
}

export function PaginaHistorico() {
  const [pagina, setPagina] = useState(1);
  const { data, isPending, isError } = usePropostas(pagina, LIMITE);
  const totalPaginas = data ? Math.max(1, Math.ceil(data.total / LIMITE)) : 1;

  return (
    <>
      <CabecalhoPagina titulo={ROTAS.historico.titulo} descricao={ROTAS.historico.descricao} />

      <Cartao titulo="Propostas" descricao={data ? `${data.total} proposta(s) registrada(s)` : 'Carregando…'}>
        {isPending ? (
          <div className="space-y-3">
            {[0, 1, 2].map((linha) => (
              <div key={linha} className="h-10 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : isError ? (
          <EstadoVazio
            icone={AlertTriangle}
            tom="perigo"
            titulo="Não foi possível carregar o histórico"
            descricao="Verifique se a API e o PostgreSQL estão em execução."
          />
        ) : data.itens.length === 0 ? (
          <EstadoVazio
            icone={Inbox}
            titulo="Nenhuma proposta registrada"
            descricao="As propostas criadas na Central aparecerão aqui com o resultado de cada banco."
            acao={
              <BotaoLink para={ROTAS.novaProposta.caminho} variante="destaque" icone={Plus}>
                Nova proposta
              </BotaoLink>
            }
          />
        ) : (
          <>
            <div className="-mx-5 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-2.5 font-medium">Proposta</th>
                    <th className="px-5 py-2.5 font-medium">Cliente</th>
                    <th className="px-5 py-2.5 font-medium">CPF</th>
                    <th className="px-5 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 font-medium">Análises bancárias</th>
                    <th className="px-5 py-2.5 font-medium">Atualizada em</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.itens.map((proposta) => (
                    <tr key={proposta.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs text-slate-500">{proposta.id.slice(0, 8)}</td>
                      <td className="px-5 py-3 font-medium text-slate-800">{proposta.clienteNome ?? <Vazio />}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-600">{proposta.cpfMascarado ?? <Vazio />}</td>
                      <td className="px-5 py-3">
                        <SeloStatusProposta status={proposta.status} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {proposta.analises.length === 0 ? (
                            <Vazio />
                          ) : (
                            proposta.analises.map((analise) => (
                              <SeloAnaliseBancaria key={analise.banco} banco={analise.banco} status={analise.status} />
                            ))
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                        {formatoData.format(new Date(proposta.atualizadaEm))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center justify-end gap-2 text-sm text-slate-500">
              <button
                type="button"
                disabled={pagina <= 1}
                onClick={() => setPagina((atual) => atual - 1)}
                className="rounded-md p-1.5 hover:bg-slate-100 disabled:opacity-40"
                aria-label="Página anterior"
              >
                <ChevronLeft className="size-4" />
              </button>
              Página {pagina} de {totalPaginas}
              <button
                type="button"
                disabled={pagina >= totalPaginas}
                onClick={() => setPagina((atual) => atual + 1)}
                className="rounded-md p-1.5 hover:bg-slate-100 disabled:opacity-40"
                aria-label="Próxima página"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </>
        )}
      </Cartao>
    </>
  );
}
