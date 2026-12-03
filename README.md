# Central de Automação de Propostas Rauzee

Sistema interno para automatizar o cadastro de propostas na plataforma **Rauzee**.

Fluxo previsto: **importação de documentos** (prints do WhatsApp, PDFs, capturas dos sistemas bancários)
→ **leitura por IA** (dados do cliente + resultado de cada banco) → **conferência e aprovação humana**
→ **cadastro automatizado na Rauzee** (Playwright).

> **Estado atual: estrutura inicial.** Interface, API, banco, filas e configuração do Playwright estão prontos.
> Importação, leitura por IA, aprovação e o cadastro em si ainda **não** estão implementados — e o worker
> recusa explicitamente qualquer job de cadastro até que o fluxo real seja construído.

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router, TanStack Query |
| Backend | Node.js 22, TypeScript, Fastify 5, Zod |
| Banco de dados | PostgreSQL (Drizzle ORM + migrações SQL) |
| Filas | Redis + BullMQ |
| Automação | Playwright (Chromium) |

## Estrutura

```
apps/web/          Interface "Central de Automação"
apps/backend/      API HTTP (src/api.ts) + worker de automação (src/worker.ts)
packages/shared/   Tipos, status e contratos compartilhados
tests/e2e/         Testes Playwright da interface
docker-compose.yml PostgreSQL + Redis para desenvolvimento
CLAUDE.md          Regras de arquitetura do projeto
```

## Pré-requisitos

- **Node.js 22.12 ou superior** e npm 10+
- **Docker** (recomendado) para PostgreSQL e Redis — ou PostgreSQL 16+ e Redis 7+ instalados localmente

## Instalação

1. Instale as dependências (na raiz do projeto):

   ```bash
   npm install
   ```

2. Instale o navegador do Playwright (usado pela automação e pelos testes e2e):

   ```bash
   npx playwright install chromium
   ```

3. Crie o arquivo de ambiente e preencha:

   ```bash
   cp .env.example .env
   ```

   - Troque `POSTGRES_PASSWORD` e use a mesma senha em `DATABASE_URL`.
   - Gere a chave de proteção de dados pessoais e cole em `DADOS_PESSOAIS_CHAVE` (**obrigatória**: sem ela a API não inicia):

     ```bash
     node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
     ```

   - `RAUZEE_EMAIL` e `RAUZEE_PASSWORD` só são necessárias para a automação (podem ficar vazias por enquanto).

4. Suba o PostgreSQL e o Redis:

   ```bash
   npm run infra:subir
   ```

5. Crie as tabelas:

   ```bash
   npm run db:migrar
   ```

## Execução (desenvolvimento)

```bash
npm run dev
```

Antes de subir, o comando verifica o ambiente (Node.js, `.env`, PostgreSQL, Redis e migrações):

- `.env` ausente ou inválido → **para** e mostra o que corrigir;
- PostgreSQL, Redis ou migrações com problema → **avisa** com o comando para resolver e sobe mesmo assim.

A verificação também pode ser rodada sozinha: `npm run verificar-ambiente`.

Sobe três processos:

| Processo | Endereço |
| --- | --- |
| Interface (Vite) | http://localhost:5173 |
| API (Fastify) | http://127.0.0.1:3333 (a interface acessa via `/api`) |
| Worker de automação | sem porta — consome a fila `cadastro-rauzee` |

Também é possível subir cada um separadamente: `npm run dev:web`, `npm run dev:api`, `npm run dev:worker`.

A interface encaminha `/api` para `API_HOST`:`API_PORTA` lidos do mesmo `.env` da API — mudou a porta
no `.env`, reinicie o `npm run dev` e os dois continuam sincronizados.

## Problemas comuns

| O que aparece | Causa | Como resolver |
| --- | --- | --- |
| Dashboard com **"API indisponível"** e serviços **"Sem resposta"** | O processo da API não está rodando (não iniciou, foi fechado ou caiu) | Abra http://127.0.0.1:3333/api/saude no navegador. Se não abrir, veja as linhas `[api]` no terminal e rode `npm run verificar-ambiente`. |
| `npm run dev` para com **"configuração inválida no .env"** | `.env` ausente ou incompleto (geralmente `DADOS_PESSOAIS_CHAVE` vazia) | Siga a mensagem: ela mostra a variável e o comando para gerar a chave. |
| **"Serviços com falha"**, PostgreSQL ou Redis **"Indisponível"** | Banco ou Redis fora do ar | `npm run infra:subir` com o Docker Desktop **aberto**. A API reconecta sozinha, sem reiniciar. |
| PostgreSQL **"Migrações pendentes"** | Tabelas não criadas ou desatualizadas | `npm run db:migrar` |
| `password authentication failed` após trocar `POSTGRES_PASSWORD` | O volume do Docker guarda a senha do **primeiro** `infra:subir` | Volte a senha antiga no `.env` **ou** apague o volume (perde os dados locais): `docker compose down -v` e depois `npm run infra:subir`. |
| Docker não sobe o PostgreSQL: porta 5432 em uso | Já existe um PostgreSQL instalado na máquina | Pare o PostgreSQL local, ou use outra porta: `POSTGRES_PORTA=5433` **e** ajuste a porta no `DATABASE_URL`. |
| `A porta 3333 já está em uso` | Outra API ainda rodando (ex.: outro terminal) | Feche o outro processo ou mude `API_PORTA` no `.env`. |

> No PowerShell do Windows, `curl` é um apelido de outro comando: use `curl.exe` ou simplesmente o navegador.

## Verificações

```bash
npm run verificar-ambiente             # .env, Node.js, PostgreSQL, Redis e migrações
npm run typecheck                      # TypeScript em todos os pacotes
npm test                               # testes unitários
npm run test:e2e                       # testes da interface com Playwright
npm run automacao:verificar-navegador  # confirma que o Playwright abre o Chromium (não acessa a Rauzee)
npm run automacao:verificar-login      # faz SOMENTE login na Rauzee com as credenciais do .env
```

`GET /api/saude` informa o estado da API, do PostgreSQL, do Redis e quantos workers estão conectados.

## Produção

```bash
npm run build
npm run start:api -w @rauzee/backend
npm run start:worker -w @rauzee/backend
```

O frontend compilado fica em `apps/web/dist` e deve ser servido por um proxy reverso (ex.: Nginx)
que encaminhe `/api` para a API. Em produção, defina `NODE_ENV=production` e guarde os segredos em
um cofre (não em arquivo dentro do servidor de aplicação, se possível).

## Banco de dados

Tabelas criadas pela migração inicial (`apps/backend/drizzle/`):

| Tabela | Conteúdo |
| --- | --- |
| `clientes` | nome, CPF **cifrado** (AES-256-GCM), índice HMAC e CPF mascarado |
| `propostas` | status do ciclo de vida, aprovador e data de aprovação (obrigatórios para cadastrar) |
| `analises_bancarias` | um resultado por banco: `aprovado`, `recusado` ou `pendente` |
| `documentos` | metadados e hash SHA-256 dos arquivos enviados |
| `execucoes_automacao` | cada tentativa do robô, com erro e horários |
| `historico_operacoes` | trilha de auditoria |

Para alterar o schema: edite `apps/backend/src/infra/banco/schema.ts`, gere a migração e aplique:

```bash
npm run db:gerar -w @rauzee/backend -- --name descricao_da_mudanca
```

```bash
npm run db:migrar
```

## Segurança e LGPD

- Senhas e chaves **somente** no `.env` (fora do git). A interface mostra apenas se estão configuradas.
- CPF nunca é salvo, logado ou exibido em texto puro.
- Payloads das filas carregam apenas identificadores.
- Capturas de diagnóstico e documentos ficam em `storage/` (fora do git) e podem conter dados pessoais.
- Nenhum cadastro na Rauzee sem aprovação humana registrada (trava no banco e no worker).

## Scripts antigos

Os scripts exploratórios que estavam na raiz (`rauzee.ts`, `teste.ts`, `gravacao.ts`, `dados.json`)
foram movidos para `apps/backend/referencias/` — veja o README daquela pasta.
