import { ShieldCheck, X, Zap } from 'lucide-react';
import { NavLink } from 'react-router';
import { MENU_PRINCIPAL, MENU_SECUNDARIO, type DefinicaoRota } from '../../app/rotas';

interface BarraLateralProps {
  aberta: boolean;
  aoFechar: () => void;
}

function ItemMenu({ rota }: { rota: DefinicaoRota }) {
  const Icone = rota.icone;
  return (
    <NavLink
      to={rota.caminho}
      end={rota.caminho === '/'}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive ? 'bg-white/10 text-white' : 'text-marca-100/80 hover:bg-white/5 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`absolute inset-y-1.5 left-0 w-1 rounded-r-full ${isActive ? 'bg-destaque-500' : 'bg-transparent'}`}
            aria-hidden
          />
          <Icone className={`size-5 ${isActive ? 'text-destaque-400' : 'text-marca-300 group-hover:text-white'}`} aria-hidden />
          {rota.titulo}
        </>
      )}
    </NavLink>
  );
}

export function BarraLateral({ aberta, aoFechar }: BarraLateralProps) {
  return (
    <>
      {/* Fundo escurecido no celular */}
      <div
        className={`fixed inset-0 z-30 bg-slate-900/50 transition-opacity lg:hidden ${aberta ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={aoFechar}
        aria-hidden
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-marca-950 transition-transform lg:translate-x-0 ${
          aberta ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Menu principal"
      >
        <div className="flex h-16 items-center justify-between gap-3 border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-destaque-500 shadow-lg shadow-destaque-500/30">
              <Zap className="size-5 text-white" aria-hidden />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-white">Central de Automação</p>
              <p className="text-xs text-marca-200/70">Propostas Rauzee</p>
            </div>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            className="rounded-md p-1.5 text-marca-200 hover:bg-white/10 lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5">
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-marca-300/60">Operação</p>
            <ul className="space-y-1">
              {MENU_PRINCIPAL.map((rota) => (
                <li key={rota.caminho}>
                  <ItemMenu rota={rota} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-marca-300/60">Sistema</p>
            <ul className="space-y-1">
              {MENU_SECUNDARIO.map((rota) => (
                <li key={rota.caminho}>
                  <ItemMenu rota={rota} />
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="m-3 rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <ShieldCheck className="size-4 text-destaque-400" aria-hidden />
            Aprovação humana obrigatória
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-marca-200/70">
            Nenhum cadastro é enviado à Rauzee sem conferência e aprovação de um responsável.
          </p>
        </div>
      </aside>
    </>
  );
}
