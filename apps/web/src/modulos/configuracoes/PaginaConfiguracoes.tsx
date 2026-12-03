import { AlertTriangle, Bot, KeyRound, Link2, Lock, ShieldCheck, Workflow, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { ROTAS } from '../../app/rotas';
import { CabecalhoPagina } from '../../componentes/ui/CabecalhoPagina';
import { Cartao } from '../../componentes/ui/Cartao';
import { EstadoVazio } from '../../componentes/ui/EstadoVazio';
import { Selo } from '../../componentes/ui/Selo';
import { useConfiguracoes } from '../../servicos/consultas';

function Item({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
      <dt className="text-sm text-slate-500">{rotulo}</dt>
      <dd className="text-right text-sm font-medium text-slate-800">{children}</dd>
    </div>
  );
}

function TituloSecao({ icone: Icone, texto }: { icone: LucideIcon; texto: string }) {
  return (
    <span className="flex items-center gap-2">
      <Icone className="size-4 text-marca-600" aria-hidden />
      {texto}
    </span>
  );
}

export function PaginaConfiguracoes() {
  const { data, isPending, isError } = useConfiguracoes();

  return (
    <>
      <CabecalhoPagina titulo={ROTAS.configuracoes.titulo} descricao={ROTAS.configuracoes.descricao} />

      <div className="mb-6 flex gap-3 rounded-xl border border-marca-200 bg-marca-50 px-4 py-3 text-sm text-marca-900">
        <KeyRound className="mt-0.5 size-5 shrink-0 text-marca-600" aria-hidden />
        <p>
          Senhas e chaves ficam somente nas variáveis de ambiente do servidor (arquivo <code className="font-mono">.env</code>).
          Esta tela mostra apenas se estão configuradas — os valores nunca são exibidos nem armazenados pela interface.
        </p>
      </div>

      {isPending ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-44 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : isError ? (
        <Cartao>
          <EstadoVazio
            icone={AlertTriangle}
            tom="perigo"
            titulo="Não foi possível carregar as configurações"
            descricao="Verifique se a API está em execução."
          />
        </Cartao>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Cartao titulo="Integração Rauzee" descricao="Acesso usado pelo worker de automação.">
            <dl className="divide-y divide-slate-100">
              <Item rotulo="Endereço">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                  <Link2 className="size-3.5 text-slate-400" aria-hidden />
                  {data.rauzee.url}
                </span>
              </Item>
              <Item rotulo="Credenciais">
                {data.rauzee.credenciaisConfiguradas ? (
                  <Selo tom="sucesso" ponto>Configuradas</Selo>
                ) : (
                  <Selo tom="atencao" ponto>Não configuradas</Selo>
                )}
              </Item>
            </dl>
          </Cartao>

          <Cartao titulo="Automação (Playwright)" descricao="Execução do navegador no worker.">
            <dl className="divide-y divide-slate-100">
              <Item rotulo="Modo do navegador">{data.automacao.headless ? 'Sem janela (headless)' : 'Com janela visível'}</Item>
              <Item rotulo="Tempo limite por ação">{(data.automacao.timeoutMs / 1000).toLocaleString('pt-BR')} s</Item>
              <Item rotulo="Aprovação humana">
                <Selo tom="destaque" ponto>Sempre obrigatória</Selo>
              </Item>
            </dl>
          </Cartao>

          <Cartao titulo="Filas (Redis + BullMQ)" descricao="Processamento assíncrono.">
            <dl className="divide-y divide-slate-100">
              <Item rotulo={'Cadastro na Rauzee'}>
                <TituloSecao icone={Bot} texto={data.filas.cadastro} />
              </Item>
              <Item rotulo="Leitura de documentos">
                <TituloSecao icone={Workflow} texto={data.filas.extracao} />
              </Item>
            </dl>
          </Cartao>

          <Cartao titulo="Proteção de dados" descricao="CPF, documentos e demais dados pessoais.">
            <dl className="divide-y divide-slate-100">
              <Item rotulo="Criptografia do CPF">
                <TituloSecao icone={Lock} texto={data.protecaoDados.criptografiaCpf} />
              </Item>
              <Item rotulo="Mascaramento em logs">
                {data.protecaoDados.mascaramentoLogs ? (
                  <TituloSecao icone={ShieldCheck} texto="Ativo" />
                ) : (
                  'Inativo'
                )}
              </Item>
              <Item rotulo="Ambiente">{data.ambiente}</Item>
            </dl>
          </Cartao>
        </div>
      )}
    </>
  );
}
