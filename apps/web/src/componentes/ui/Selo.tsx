import type { ReactNode } from 'react';

export type TomSelo = 'neutro' | 'marca' | 'destaque' | 'sucesso' | 'perigo' | 'atencao';

const TONS: Record<TomSelo, string> = {
  neutro: 'bg-slate-100 text-slate-700 ring-slate-200',
  marca: 'bg-marca-50 text-marca-700 ring-marca-200',
  destaque: 'bg-destaque-50 text-destaque-700 ring-destaque-200',
  sucesso: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  perigo: 'bg-rose-50 text-rose-700 ring-rose-200',
  atencao: 'bg-amber-50 text-amber-800 ring-amber-200',
};

const PONTOS: Record<TomSelo, string> = {
  neutro: 'bg-slate-400',
  marca: 'bg-marca-500',
  destaque: 'bg-destaque-500',
  sucesso: 'bg-emerald-500',
  perigo: 'bg-rose-500',
  atencao: 'bg-amber-500',
};

interface SeloProps {
  tom?: TomSelo;
  ponto?: boolean;
  children: ReactNode;
}

export function Selo({ tom = 'neutro', ponto = false, children }: SeloProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONS[tom]}`}
    >
      {ponto && <span className={`size-1.5 rounded-full ${PONTOS[tom]}`} aria-hidden />}
      {children}
    </span>
  );
}
