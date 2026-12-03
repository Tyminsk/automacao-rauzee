# Referências da Rauzee (scripts exploratórios)

Arquivos que já existiam na raiz do repositório antes da estrutura inicial.
Foram **movidos para cá, não apagados**, porque contêm seletores reais capturados
no sistema da Rauzee e servem de base para o módulo `src/modulos/automacao-rauzee`.

| Arquivo | Origem | Finalidade |
| --- | --- | --- |
| `explorar-campos.ts` | `rauzee.ts` | Abre a Rauzee, pausa para login manual e lista os `input` da página. |
| `login-ate-selecao-cliente.ts` | `teste.ts` | Login com `RAUZEE_EMAIL`/`RAUZEE_PASSWORD` e navegação até a seleção do cliente. |
| `gravacao-codegen.ts` | `gravacao.ts` | Gravação do `playwright codegen` com o fluxo completo de criação. **Saneada** (credenciais e CPF removidos). |
| `dados-exemplo.json` | `dados.json` | Exemplo de estrutura de dados (cliente + análises por banco). CPF fictício. |

Regras:

- Nenhum desses arquivos é compilado (`tsconfig`) nem executado pelos testes.
- Não execute `gravacao-codegen.ts`: os últimos passos iniciam um processo real na Rauzee.
- Os cadastros só podem ser feitos pelo worker, após aprovação humana registrada.
- O histórico do VS Code (`.history/`) e `node_modules/` deixaram de ser versionados.
