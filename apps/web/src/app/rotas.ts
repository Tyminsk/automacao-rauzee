import { FilePlus2, FileUp, History, LayoutDashboard, Settings, type LucideIcon } from 'lucide-react';

export interface DefinicaoRota {
  caminho: string;
  titulo: string;
  descricao: string;
  icone: LucideIcon;
}

export const ROTAS = {
  dashboard: {
    caminho: '/',
    titulo: 'Dashboard',
    descricao: 'Visão geral das propostas, das análises bancárias e da automação.',
    icone: LayoutDashboard,
  },
  novaProposta: {
    caminho: '/propostas/nova',
    titulo: 'Nova proposta',
    descricao: 'Monte a proposta a partir dos documentos, confira os dados e aprove o cadastro.',
    icone: FilePlus2,
  },
  importacao: {
    caminho: '/documentos/importacao',
    titulo: 'Importação de documentos',
    descricao: 'Envie prints do WhatsApp, PDFs e capturas dos sistemas bancários para leitura assistida.',
    icone: FileUp,
  },
  historico: {
    caminho: '/propostas/historico',
    titulo: 'Histórico de propostas',
    descricao: 'Acompanhe o andamento, os resultados por banco e as execuções de cada proposta.',
    icone: History,
  },
  configuracoes: {
    caminho: '/configuracoes',
    titulo: 'Configurações',
    descricao: 'Integrações, automação, filas e proteção de dados.',
    icone: Settings,
  },
} as const satisfies Record<string, DefinicaoRota>;

export const MENU_PRINCIPAL: DefinicaoRota[] = [
  ROTAS.dashboard,
  ROTAS.novaProposta,
  ROTAS.importacao,
  ROTAS.historico,
];

export const MENU_SECUNDARIO: DefinicaoRota[] = [ROTAS.configuracoes];

export function rotaPorCaminho(caminho: string): DefinicaoRota | undefined {
  return Object.values(ROTAS).find((rota) => rota.caminho === caminho);
}
