/**
 * Proteção de dados pessoais (LGPD) em repouso.
 *
 * - `cifrar`/`decifrar`: AES-256-GCM (confidencialidade + integridade).
 * - `indiceBusca`: HMAC-SHA256 determinístico, para localizar um CPF sem decifrar a tabela.
 *
 * As duas subchaves são derivadas (HKDF) da chave mestra DADOS_PESSOAIS_CHAVE,
 * para que o índice de busca não revele nada sobre a chave de cifra.
 */
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';

const ALGORITMO = 'aes-256-gcm';
const VERSAO_FORMATO = 'v1';
const TAMANHO_IV = 12;

export class ProtetorDadosPessoais {
  readonly #chaveCifra: Buffer;
  readonly #chaveIndice: Buffer;

  constructor(chaveMestraBase64: string) {
    const chaveMestra = Buffer.from(chaveMestraBase64, 'base64');
    if (chaveMestra.length !== 32) {
      throw new Error('A chave de dados pessoais deve ter 32 bytes.');
    }
    this.#chaveCifra = Buffer.from(hkdfSync('sha256', chaveMestra, Buffer.alloc(0), 'rauzee:cifra:v1', 32));
    this.#chaveIndice = Buffer.from(hkdfSync('sha256', chaveMestra, Buffer.alloc(0), 'rauzee:indice:v1', 32));
  }

  /** Retorna `v1:<iv>:<tag>:<conteudo>` (base64url). */
  cifrar(textoPlano: string): string {
    const iv = randomBytes(TAMANHO_IV);
    const cifra = createCipheriv(ALGORITMO, this.#chaveCifra, iv);
    const conteudo = Buffer.concat([cifra.update(textoPlano, 'utf8'), cifra.final()]);
    const tag = cifra.getAuthTag();
    return [VERSAO_FORMATO, iv, tag, conteudo].map((parte) => (typeof parte === 'string' ? parte : parte.toString('base64url'))).join(':');
  }

  decifrar(valorCifrado: string): string {
    const [versao, iv, tag, conteudo] = valorCifrado.split(':');
    if (versao !== VERSAO_FORMATO || !iv || !tag || !conteudo) {
      throw new Error('Formato de dado cifrado inválido.');
    }
    const decifra = createDecipheriv(ALGORITMO, this.#chaveCifra, Buffer.from(iv, 'base64url'));
    decifra.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([decifra.update(Buffer.from(conteudo, 'base64url')), decifra.final()]).toString('utf8');
  }

  /** Índice determinístico para busca/unicidade (ex.: CPF só com dígitos). */
  indiceBusca(valor: string): string {
    return createHmac('sha256', this.#chaveIndice).update(valor, 'utf8').digest('hex');
  }
}
