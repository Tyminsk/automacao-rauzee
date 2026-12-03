/**
 * Limita o tempo de espera de uma operação externa (banco, Redis, fila).
 * Evita que uma requisição fique pendurada para sempre quando um serviço cai.
 */
export class ErroTempoEsgotado extends Error {
  constructor(rotulo: string, ms: number) {
    super(`${rotulo}: sem resposta em ${ms} ms`);
    this.name = 'ErroTempoEsgotado';
  }
}

export function comTempoLimite<T>(promessa: Promise<T>, ms: number, rotulo = 'operação'): Promise<T> {
  let temporizador: NodeJS.Timeout | undefined;
  const limite = new Promise<never>((_, rejeitar) => {
    temporizador = setTimeout(() => rejeitar(new ErroTempoEsgotado(rotulo, ms)), ms);
  });
  return Promise.race([promessa, limite]).finally(() => clearTimeout(temporizador));
}
