import {
  ROTULO_STATUS_ANALISE,
  ROTULO_STATUS_PROPOSTA,
  type StatusAnaliseBancaria,
  type StatusProposta,
} from '@rauzee/shared';
import { Selo, type TomSelo } from '../../componentes/ui/Selo';

export const TOM_STATUS_ANALISE: Record<StatusAnaliseBancaria, TomSelo> = {
  aprovado: 'sucesso',
  recusado: 'perigo',
  pendente: 'atencao',
};

const TOM_STATUS_PROPOSTA: Record<StatusProposta, TomSelo> = {
  rascunho: 'neutro',
  aguardando_conferencia: 'destaque',
  aprovada: 'marca',
  em_cadastro: 'marca',
  cadastrada: 'sucesso',
  erro: 'perigo',
  cancelada: 'neutro',
};

export function SeloStatusProposta({ status }: { status: StatusProposta }) {
  return (
    <Selo tom={TOM_STATUS_PROPOSTA[status]} ponto>
      {ROTULO_STATUS_PROPOSTA[status]}
    </Selo>
  );
}

export function SeloAnaliseBancaria({ banco, status }: { banco: string; status: StatusAnaliseBancaria }) {
  return (
    <Selo tom={TOM_STATUS_ANALISE[status]}>
      {banco}: {ROTULO_STATUS_ANALISE[status]}
    </Selo>
  );
}
