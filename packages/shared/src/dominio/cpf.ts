/**
 * Utilitários de CPF. Nunca registre o CPF completo em logs, mensagens de erro
 * ou payloads de fila — use `mascararCpf`.
 */

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

/** Valida os dígitos verificadores do CPF. Não consulta nenhuma base externa. */
export function cpfValido(valor: string): boolean {
  const cpf = somenteDigitos(valor);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const digitos = cpf.split('').map(Number);
  const calcularDv = (quantidade: number): number => {
    let soma = 0;
    for (let i = 0; i < quantidade; i++) {
      soma += (digitos[i] ?? 0) * (quantidade + 1 - i);
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  return calcularDv(9) === digitos[9] && calcularDv(10) === digitos[10];
}

/**
 * Máscara para exibição: mantém apenas o 4º ao 9º dígito, no padrão usado
 * em comprovantes (ex.: `***.456.789-**`).
 */
export function mascararCpf(valor: string): string {
  const cpf = somenteDigitos(valor);
  if (cpf.length !== 11) return '***.***.***-**';
  return `***.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-**`;
}

export function formatarCpf(valor: string): string {
  const cpf = somenteDigitos(valor);
  if (cpf.length !== 11) return valor;
  return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`;
}
