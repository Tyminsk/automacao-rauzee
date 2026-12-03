import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EstadoVazioProps {
  icone: LucideIcon;
  titulo: string;
  descricao?: string;
  acao?: ReactNode;
  tom?: 'neutro' | 'perigo';
}

export function EstadoVazio({ icone: Icone, titulo, descricao, acao, tom = 'neutro' }: EstadoVazioProps) {
  const corIcone = tom === 'perigo' ? 'bg-rose-50 text-rose-600' : 'bg-marca-50 text-marca-600';
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
      <div className={`mb-3 flex size-12 items-center justify-center rounded-full ${corIcone}`}>
        <Icone className="size-6" aria-hidden />
      </div>
      <p className="text-sm font-semibold text-slate-900">{titulo}</p>
      {descricao && <p className="mt-1 max-w-sm text-sm text-slate-500">{descricao}</p>}
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  );
}
