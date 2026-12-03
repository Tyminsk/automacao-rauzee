import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Writable } from 'node:stream';
import { pino } from 'pino';
import { CAMINHOS_PROTEGIDOS } from './registro.js';

function registradorEmMemoria() {
  const linhas: string[] = [];
  const destino = new Writable({
    write(pedaco, _codificacao, pronto) {
      linhas.push(String(pedaco));
      pronto();
    },
  });
  const registro = pino({ redact: { paths: CAMINHOS_PROTEGIDOS, censor: '[PROTEGIDO]' } }, destino);
  return { registro, linhas };
}

describe('registro (logs)', () => {
  it('mascara CPF, senha e token em qualquer nível de aninhamento usual', () => {
    const { registro, linhas } = registradorEmMemoria();
    registro.info({ cpf: '52998224725', cliente: { cpf: '52998224725', nome: 'Teste' }, job: { dados: { senha: 'x', token: 'y' } } }, 'evento');
    const saida = linhas.join('');
    assert.ok(!saida.includes('52998224725'));
    assert.ok(!saida.includes('"senha":"x"'));
    assert.ok(!saida.includes('"token":"y"'));
    assert.ok(saida.includes('[PROTEGIDO]'));
  });

  it('mascara o cabeçalho Authorization das requisições', () => {
    const { registro, linhas } = registradorEmMemoria();
    registro.info({ req: { headers: { authorization: 'Bearer segredo' } } }, 'requisicao');
    assert.ok(!linhas.join('').includes('segredo'));
  });
});
