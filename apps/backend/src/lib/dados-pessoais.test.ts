import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { ProtetorDadosPessoais } from './dados-pessoais.js';

const protetor = new ProtetorDadosPessoais(randomBytes(32).toString('base64'));

describe('ProtetorDadosPessoais', () => {
  it('cifra e decifra mantendo o valor original', () => {
    const cifrado = protetor.cifrar('52998224725');
    assert.notEqual(cifrado, '52998224725');
    assert.ok(!cifrado.includes('52998224725'));
    assert.equal(protetor.decifrar(cifrado), '52998224725');
  });

  it('gera cifras diferentes para o mesmo valor (IV aleatório)', () => {
    assert.notEqual(protetor.cifrar('52998224725'), protetor.cifrar('52998224725'));
  });

  it('rejeita dado adulterado', () => {
    const cifrado = protetor.cifrar('52998224725');
    const partes = cifrado.split(':');
    const conteudo = Buffer.from(partes[3] ?? '', 'base64url');
    conteudo[0] = (conteudo[0] ?? 0) ^ 0xff;
    partes[3] = conteudo.toString('base64url');
    assert.throws(() => protetor.decifrar(partes.join(':')));
  });

  it('gera índice de busca determinístico e dependente da chave', () => {
    assert.equal(protetor.indiceBusca('52998224725'), protetor.indiceBusca('52998224725'));
    const outro = new ProtetorDadosPessoais(randomBytes(32).toString('base64'));
    assert.notEqual(protetor.indiceBusca('52998224725'), outro.indiceBusca('52998224725'));
  });

  it('exige chave de 32 bytes', () => {
    assert.throws(() => new ProtetorDadosPessoais(randomBytes(16).toString('base64')));
  });
});
