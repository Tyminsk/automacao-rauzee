import { Compass, LayoutDashboard } from 'lucide-react';
import { ROTAS } from '../../app/rotas';
import { BotaoLink } from '../../componentes/ui/BotaoLink';
import { Cartao } from '../../componentes/ui/Cartao';
import { EstadoVazio } from '../../componentes/ui/EstadoVazio';

export function PaginaNaoEncontrada() {
  return (
    <Cartao>
      <EstadoVazio
        icone={Compass}
        titulo="Página não encontrada"
        descricao="O endereço acessado não existe na Central de Automação."
        acao={
          <BotaoLink para={ROTAS.dashboard.caminho} icone={LayoutDashboard}>
            Voltar ao dashboard
          </BotaoLink>
        }
      />
    </Cartao>
  );
}
