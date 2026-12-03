import { ChevronRight, Menu, Plus } from 'lucide-react';
import { useLocation } from 'react-router';
import { ROTAS, rotaPorCaminho } from '../../app/rotas';
import { useSaude } from '../../servicos/consultas';
import { BotaoLink } from '../ui/BotaoLink';
import { Selo } from '../ui/Selo';

function IndicadorServicos() {
  const { data, isPending, isError } = useSaude();

  if (isPending) return <Selo ponto>Verificando serviços…</Selo>;
  if (isError) return <Selo tom="perigo" ponto>API indisponível</Selo>;
  if (data.status === 'operacional') return <Selo tom="sucesso" ponto>Serviços operacionais</Selo>;
  return <Selo tom="atencao" ponto>Serviços com falha</Selo>;
}

export function BarraSuperior({ aoAbrirMenu }: { aoAbrirMenu: () => void }) {
  const { pathname } = useLocation();
  const rotaAtual = rotaPorCaminho(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-10">
      <button
        type="button"
        onClick={aoAbrirMenu}
        className="-ml-1 rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu className="size-5" />
      </button>

      <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Trilha de navegação">
        <span className="hidden text-slate-400 sm:inline">Central de Automação</span>
        <ChevronRight className="hidden size-4 text-slate-300 sm:inline" aria-hidden />
        <span className="truncate font-medium text-slate-800">{rotaAtual?.titulo ?? 'Página não encontrada'}</span>
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <IndicadorServicos />
        {/* O Dashboard já tem o atalho no cabeçalho da página. */}
        {pathname !== ROTAS.novaProposta.caminho && pathname !== ROTAS.dashboard.caminho && (
          <span className="hidden sm:inline-flex">
            <BotaoLink para={ROTAS.novaProposta.caminho} variante="destaque" icone={Plus}>
              Nova proposta
            </BotaoLink>
          </span>
        )}
      </div>
    </header>
  );
}
