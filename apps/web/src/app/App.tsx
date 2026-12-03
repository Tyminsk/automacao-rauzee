import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router';
import { LayoutPrincipal } from '../componentes/layout/LayoutPrincipal';
import { PaginaConfiguracoes } from '../modulos/configuracoes/PaginaConfiguracoes';
import { PaginaDashboard } from '../modulos/dashboard/PaginaDashboard';
import { PaginaImportacao } from '../modulos/documentos/PaginaImportacao';
import { PaginaNaoEncontrada } from '../modulos/erros/PaginaNaoEncontrada';
import { PaginaHistorico } from '../modulos/propostas/PaginaHistorico';
import { PaginaNovaProposta } from '../modulos/propostas/PaginaNovaProposta';
import { ROTAS } from './rotas';

const clienteConsultas = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 10_000 },
  },
});

export function App() {
  return (
    <QueryClientProvider client={clienteConsultas}>
      <BrowserRouter>
        <Routes>
          <Route element={<LayoutPrincipal />}>
            <Route index element={<PaginaDashboard />} />
            <Route path={ROTAS.novaProposta.caminho} element={<PaginaNovaProposta />} />
            <Route path={ROTAS.importacao.caminho} element={<PaginaImportacao />} />
            <Route path={ROTAS.historico.caminho} element={<PaginaHistorico />} />
            <Route path={ROTAS.configuracoes.caminho} element={<PaginaConfiguracoes />} />
            <Route path="*" element={<PaginaNaoEncontrada />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
