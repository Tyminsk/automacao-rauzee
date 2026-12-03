import type { ReactNode } from 'react';

interface CartaoProps {
  titulo?: string;
  descricao?: string;
  acao?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Cartao({ titulo, descricao, acao, className = '', children }: CartaoProps) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {(titulo || acao) && (
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            {titulo && <h2 className="text-sm font-semibold text-slate-900">{titulo}</h2>}
            {descricao && <p className="mt-0.5 text-xs text-slate-500">{descricao}</p>}
          </div>
          {acao}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
