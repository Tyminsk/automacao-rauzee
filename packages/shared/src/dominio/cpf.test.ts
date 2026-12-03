import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cpfValido, formatarCpf, mascararCpf, somenteDigitos } from './cpf.js';

// CPFs gerados apenas para teste (dígitos verificadores válidos, sem titular conhecido).
const CPF_VALIDO = '529.982.247-25';

describe('cpf', () => {
  it('remove caracteres não numéricos', () => {
    assert.equal(somenteDigitos(CPF_VALIDO), '52998224725');
  });

  it('valida dígitos verificadores', () => {
    assert.equal(cpfValido(CPF_VALIDO), true);
    assert.equal(cpfValido('529.982.247-24'), false);
    assert.equal(cpfValido('111.111.111-11'), false);
    assert.equal(cpfValido('123'), false);
  });

  it('mascara o CPF para exibição', () => {
    assert.equal(mascararCpf(CPF_VALIDO), '***.982.247-**');
    assert.equal(mascararCpf('abc'), '***.***.***-**');
  });

  it('formata o CPF', () => {
    assert.equal(formatarCpf('52998224725'), CPF_VALIDO);
  });
});
