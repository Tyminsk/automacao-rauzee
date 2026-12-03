import { Construction } from 'lucide-react';
import type { ReactNode } from 'react';

/** Aviso padrão para funcionalidades previstas, mas ainda não implementadas. */
export function AvisoEtapa({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 flex gap-3 rounded-xl border border-destaque-200 bg-destaque-50 px-4 py-3 text-sm text-destaque-800">
      <Construction className="mt-0.5 size-5 shrink-0 text-destaque-600" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
