import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { BarraLateral } from './BarraLateral';
import { BarraSuperior } from './BarraSuperior';

export function LayoutPrincipal() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { pathname } = useLocation();

  // Fecha o menu móvel ao trocar de página.
  useEffect(() => setMenuAberto(false), [pathname]);

  return (
    <div className="min-h-screen">
      <BarraLateral aberta={menuAberto} aoFechar={() => setMenuAberto(false)} />
      <div className="flex min-h-screen flex-col lg:pl-72">
        <BarraSuperior aoAbrirMenu={() => setMenuAberto(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </main>
        <footer className="border-t border-slate-200 px-4 py-4 text-xs text-slate-400 sm:px-6 lg:px-10">
          Central de Automação · uso interno · dados pessoais protegidos conforme a LGPD
        </footer>
      </div>
    </div>
  );
}
