import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

export type VarianteBotao = 'destaque' | 'primario' | 'contorno';

const VARIANTES: Record<VarianteBotao, string> = {
  destaque: 'bg-destaque-500 text-white shadow-sm hover:bg-destaque-600',
  primario: 'bg-marca-600 text-white shadow-sm hover:bg-marca-700',
  contorno: 'bg-white text-marca-700 ring-1 ring-inset ring-marca-200 hover:bg-marca-50',
};

export const CLASSE_BOTAO =
  'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors';

interface BotaoLinkProps {
  para: string;
  variante?: VarianteBotao;
  icone?: LucideIcon;
  children: ReactNode;
}

export function BotaoLink({ para, variante = 'primario', icone: Icone, children }: BotaoLinkProps) {
  return (
    <Link to={para} className={`${CLASSE_BOTAO} ${VARIANTES[variante]}`}>
      {Icone && <Icone className="size-4" aria-hidden />}
      {children}
    </Link>
  );
}
