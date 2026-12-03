import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ErroTempoEsgotado, comTempoLimite } from './tempo-limite.js';

describe('comTempoLimite', () => {
  it('devolve o resultado quando a operação termina a tempo', async () => {
    assert.equal(await comTempoLimite(Promise.resolve(42), 100), 42);
  });

  it('rejeita quando a operação não responde dentro do limite', async () => {
    const nuncaResolve = new Promise<never>(() => undefined);
    await assert.rejects(comTempoLimite(nuncaResolve, 20, 'redis'), (erro: unknown) => {
      assert.ok(erro instanceof ErroTempoEsgotado);
      assert.match((erro as Error).message, /redis: sem resposta em 20 ms/);
      return true;
    });
  });

  it('propaga o erro original da operação', async () => {
    await assert.rejects(comTempoLimite(Promise.reject(new Error('falhou')), 100), /falhou/);
  });
});
