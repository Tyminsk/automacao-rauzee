import { useQuery } from '@tanstack/react-query';
import { api } from './api';

export function useSaude() {
  return useQuery({ queryKey: ['saude'], queryFn: api.saude, refetchInterval: 15_000 });
}

export function useResumoDashboard() {
  return useQuery({ queryKey: ['dashboard', 'resumo'], queryFn: api.resumoDashboard, refetchInterval: 30_000 });
}

export function usePropostas(pagina: number, limite = 20) {
  return useQuery({ queryKey: ['propostas', pagina, limite], queryFn: () => api.propostas(pagina, limite) });
}

export function useConfiguracoes() {
  return useQuery({ queryKey: ['configuracoes'], queryFn: api.configuracoes });
}
