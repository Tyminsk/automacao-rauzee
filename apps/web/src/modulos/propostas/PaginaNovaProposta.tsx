import { FileUp, Landmark, ShieldCheck, UserRound, UserCheck, type LucideIcon } from 'lucide-react';
import { ROTULO_STATUS_ANALISE, STATUS_ANALISE_BANCARIA } from '@rauzee/shared';
import { ROTAS } from '../../app/rotas';
import { AvisoEtapa } from '../../componentes/ui/AvisoEtapa';
import { CabecalhoPagina } from '../../componentes/ui/CabecalhoPagina';
import { Cartao } from '../../componentes/ui/Cartao';
import { Selo } from '../../componentes/ui/Selo';
import { TOM_STATUS_ANALISE } from './SeloStatus';

const PASSOS: { titulo: string; descricao: string; icone: LucideIcon }[] = [
  { titulo: 'Documentos', descricao: 'Anexar prints, PDFs e capturas', icone: FileUp },
  { titulo: 'Dados do cliente', descricao: 'Conferir dados extraídos', icone: UserRound },
  { titulo: 'Análises bancárias', descricao: 'Resultado por banco', icone: Landmark },
  { titulo: 'Conferência e aprovação', descricao: 'Liberar o cadastro', icone: UserCheck },
];

const REGRAS = [
  'Todo dado extraído pela IA aparece marcado como “a conferir” até ser revisado.',
  'Campos que não constam nos documentos ficam em branco — nada é presumido ou completado.',
  'Cada banco recebe seu próprio resultado: aprovado, recusado ou pendente.',
  'O cadastro na Rauzee só é enfileirado depois da aprovação, com o nome do responsável registrado.',
];

function CampoPrevia({ rotulo }: { rotulo: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-600">{rotulo}</span>
      <input
        disabled
        className="mt-1 block w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-400"
        placeholder="Preenchido após a leitura dos documentos"
      />
    </label>
  );
}

export function PaginaNovaProposta() {
  return (
    <>
      <CabecalhoPagina titulo={ROTAS.novaProposta.titulo} descricao={ROTAS.novaProposta.descricao} />

      <AvisoEtapa>
        <strong className="font-semibold">Tela em construção.</strong> A estrutura do fluxo já está definida; o
        preenchimento e a aprovação serão habilitados na próxima etapa do projeto.
      </AvisoEtapa>

      <ol className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {PASSOS.map((passo, indice) => {
          const Icone = passo.icone;
          const atual = indice === 0;
          return (
            <li
              key={passo.titulo}
              className={`flex items-center gap-3 rounded-xl border bg-white p-4 ${atual ? 'border-marca-300 ring-1 ring-marca-200' : 'border-slate-200'}`}
            >
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                  atual ? 'bg-marca-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Icone className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-400">Passo {indice + 1}</p>
                <p className="text-sm font-semibold text-slate-900">{passo.titulo}</p>
                <p className="text-xs text-slate-500">{passo.descricao}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Cartao titulo="Dados do cliente" descricao="Prévia da seção de conferência.">
            <div className="grid gap-4 sm:grid-cols-2">
              <CampoPrevia rotulo="Nome completo" />
              <CampoPrevia rotulo="CPF" />
              <CampoPrevia rotulo="Valor da proposta" />
            </div>
          </Cartao>

          <Cartao titulo="Análises bancárias" descricao="Cada banco é registrado separadamente.">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              Resultados possíveis:
              {STATUS_ANALISE_BANCARIA.map((status) => (
                <Selo key={status} tom={TOM_STATUS_ANALISE[status]} ponto>
                  {ROTULO_STATUS_ANALISE[status]}
                </Selo>
              ))}
            </div>
          </Cartao>
        </div>

        <Cartao titulo="Regras desta tela">
          <ul className="space-y-3">
            {REGRAS.map((regra) => (
              <li key={regra} className="flex gap-2.5 text-sm text-slate-600">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-destaque-500" aria-hidden />
                {regra}
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled
            className="mt-5 w-full cursor-not-allowed rounded-lg bg-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-500"
          >
            Iniciar proposta — disponível na próxima etapa
          </button>
        </Cartao>
      </div>
    </>
  );
}
