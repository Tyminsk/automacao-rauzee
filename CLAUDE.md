# CLAUDE.md — Central de Automação de Propostas Rauzee

Sistema interno de um correspondente bancário. O usuário envia prints do WhatsApp, PDFs,
imagens e capturas de sistemas bancários; uma IA organiza os dados do cliente e os resultados
das análises por banco; uma pessoa confere e aprova; só então o Playwright cadastra a proposta
na plataforma Rauzee.

## Regras invioláveis

Estas regras valem para qualquer mudança. Se uma tarefa parecer exigir quebrá-las, pare e pergunte.

1. **Não invente endpoints da Rauzee.** A Rauzee é acessada só pela interface web, via Playwright.
   URLs e seletores ficam em `apps/backend/src/modulos/automacao-rauzee/seletores.ts` e precisam ter
   sido observados no sistema real (gravação com `playwright codegen`). Não existe API da Rauzee neste projeto.
2. **Não implemente integração fictícia.** Nada de mocks, respostas simuladas ou "sucesso" falso fora dos
   testes. Funcionalidade ainda não feita deve falhar de forma explícita (ex.: `UnrecoverableError('... não implementado')`).
3. **Não armazene senhas no código.** Segredos só em variáveis de ambiente (`.env`, nunca versionado),
   validadas em `apps/backend/src/config/ambiente.ts`. A API expõe apenas "configurado: sim/não".
4. **Não execute cadastros sem aprovação humana.** Três travas, todas obrigatórias:
   - banco: `CHECK propostas_aprovacao_humana_obrigatoria` (status `aprovada`/`em_cadastro`/`cadastrada` exige `aprovada_por` + `aprovada_em`);
   - worker: `processador.ts` recusa job se a proposta não estiver `aprovada` com aprovador registrado;
   - API (próxima etapa): só enfileira cadastro para proposta aprovada.
   Nunca remova, contorne ou "facilite" essas travas, nem em ambiente de desenvolvimento.
5. **Não invente informações extraídas de documentos.** Campo não encontrado = `null` e sinalizado para
   conferência. Nunca completar, deduzir ou "corrigir" CPF, nome, valores ou resultado de banco.
   Toda extração entra como `aguardando_conferencia`.
6. **Registre erros e histórico.** Ações relevantes e falhas vão para `historico_operacoes`
   (`modulos/auditoria/historico.ts`); execuções do robô vão para `execucoes_automacao`; logs via pino.
7. **Proteja dados pessoais (LGPD).**
   - CPF: salvo cifrado (AES-256-GCM, `lib/dados-pessoais.ts`) + índice HMAC para busca + versão mascarada para exibição.
   - Nunca logar, retornar na API, colocar em payload de fila ou em `detalhes` de auditoria dados pessoais em claro.
     Os logs mascaram `cpf`, `senha`, `password`, `token` etc. (`lib/registro.ts`) — mas isso é rede de segurança, não licença.
   - Capturas de tela e documentos ficam em `ARMAZENAMENTO_DIR` (fora do git).
   - Não commitar dados reais (CPF, nomes, e-mails, prints) em código, testes, fixtures ou mensagens de commit.
8. **Resultados independentes por banco.** Cada banco tem sua linha em `analises_bancarias`
   (`aprovado` | `recusado` | `pendente`), única por proposta+banco. Nunca derive o resultado de um banco a partir de outro.

## Estrutura

```
apps/
  web/        React + TypeScript + Vite + Tailwind CSS v4 (interface "Central de Automação")
  backend/    Node + TypeScript: API Fastify (src/api.ts) e worker BullMQ/Playwright (src/worker.ts)
    src/config/          variáveis de ambiente (zod)
    src/infra/banco/     Drizzle: schema, conexão, migrador
    src/infra/fila/      Redis (ioredis) e filas BullMQ
    src/lib/             utilitários transversais (logs, criptografia de dados pessoais)
    src/modulos/<nome>/  módulos de domínio: rotas.ts, repositorio.ts, ...
    src/scripts/         verificações manuais (navegador, login)
    drizzle/             migrações SQL geradas (versionadas)
    referencias/         scripts exploratórios originais da Rauzee (não compilados, não executar)
packages/
  shared/     tipos, status, contratos da API e utilitários de CPF usados por web e backend
tests/e2e/    testes Playwright da interface (não acessam a Rauzee)
```

## Convenções

- **Idioma**: domínio, UI, logs e mensagens em português. Termos técnicos consagrados podem ficar em inglês.
- **Módulos**: cada domínio fica em `src/modulos/<nome>/`. Rotas não acessam o banco direto: usam o repositório
  do módulo. Um módulo importa de outro apenas funções exportadas, nunca detalhes internos.
- **Contratos**: tipos de request/response e status ficam em `@rauzee/shared`. Ao mudar um status, mude também
  o enum no schema e gere migração.
- **API**: prefixo `/api/v1` (saúde em `/api/saude`). Validação de entrada com zod. Erros 5xx retornam mensagem
  genérica + `requisicaoId`; detalhes só no log.
- **Banco**: alterou `schema.ts` → `npm run db:gerar -w @rauzee/backend -- --name <descricao>` → revisar o SQL → `npm run db:migrar`.
  Nunca editar migração já aplicada.
- **Resiliência**: chamadas a serviços externos em rotas HTTP usam `comTempoLimite` (`lib/tempo-limite.ts`);
  nenhuma requisição pode ficar pendurada. Conexão Redis da API usa o perfil `api` (falha rápido); só o worker
  usa o perfil `worker`. Pool do PostgreSQL, conexões Redis, `Queue` e `Worker` sempre com listener de `error`
  (sem ele, uma queda derruba o processo ou inunda o terminal).
- **Filas**: nomes em `FILAS` (shared). Payload só com IDs. Cadastro com `concurrency: 1` e poucas tentativas
  (cadastro duplicado na Rauzee é pior que falha visível). Processadores devem ser idempotentes.
- **Playwright (automação)**: um navegador por job, sempre fechado em `finally`. Preferir `getByTestId`/`getByRole`.
  Em falha, salvar captura com `salvarCapturaDiagnostico` e registrar no histórico. Antes de clicar no botão que
  efetiva o cadastro, conferir na tela os dados aprovados.
- **IA (próximas etapas)**: saída estruturada validada por schema zod; cada campo com origem (documento/trecho) e
  confiança; ausente = `null`; resultado sempre vai para conferência humana.
- **Frontend**: telas em `src/modulos/<funcionalidade>/`, componentes reutilizáveis em `src/componentes/ui/`,
  chamadas HTTP em `src/servicos/` (TanStack Query). Cores pelos tokens `marca-*` (azul) e `destaque-*` (laranja)
  definidos em `src/index.css`. Nunca exibir CPF completo.
- **Pacote shared sem build em desenvolvimento**: `@rauzee/shared` exporta o código-fonte pela condição
  `@rauzee/source` (usada por `tsc`, Vite e `tsx --conditions=@rauzee/source`). Em produção, usa `dist/` —
  por isso `npm run build` compila `shared` primeiro.

## Comandos

```bash
npm run dev            # verifica o ambiente e sobe API + worker + web
npm run verificar-ambiente  # .env, Node.js, PostgreSQL, Redis e migrações
npm run typecheck      # TypeScript em todos os pacotes
npm test               # testes unitários (node:test via tsx)
npm run test:e2e       # testes Playwright da interface
npm run build          # build de produção
npm run db:gerar       # gera migração a partir do schema
npm run db:migrar      # aplica migrações
```

## Antes de concluir uma tarefa

1. `npm run typecheck`, `npm test` e `npm run build` passando.
2. Mudou a interface? `npm run test:e2e`.
3. Nenhum segredo ou dado pessoal real no diff.
4. As oito regras acima continuam valendo.
