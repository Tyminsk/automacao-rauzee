/**
 * Seletores e caminhos da Rauzee.
 *
 * ORIGEM: todos foram capturados no sistema real com `playwright codegen`
 * (ver `referencias/gravacao-codegen.ts` e `referencias/login-ate-selecao-cliente.ts`).
 * Não adicione seletores ou URLs que não tenham sido observados no sistema.
 * Quando a Rauzee mudar a tela, regrave o fluxo e atualize este arquivo.
 */

export const CAMINHOS_RAUZEE = {
  login: '/bancario/acessar?to=/bancario/processos',
  processos: '/bancario/processos',
} as const;

/** Padrão de URL esperado após login bem-sucedido. */
export const PADRAO_URL_POS_LOGIN = '**/bancario/processos**';

export const SELETORES_RAUZEE = {
  login: {
    email: { testId: 'email' },
    senha: { testId: 'password' },
    entrar: { testId: 'submit' },
  },
  /** Modal exibido após o login (nem sempre aparece). */
  modalAviso: {
    fechar: { papel: 'button', nome: 'Fechar' },
  },
  novaProposta: {
    criar: { testId: 'btn-create-loan' },
    fluxoPadrao: { papel: 'button', nome: 'Fluxo padrão' },
    esteiraBancoPrivadoA: { papel: 'button', nome: 'ESTEIRA FLUXO BANCO PRIVADO A' },
    cpfCnpj: { testId: 'cpf-cnpj-input' },
    iniciar: { testId: 'btn-start-loan' },
  },
} as const;
