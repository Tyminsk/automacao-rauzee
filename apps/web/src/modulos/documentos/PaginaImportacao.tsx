import { FileImage, FileText, Fingerprint, Lock, MessageSquareText, MonitorSmartphone, UploadCloud } from 'lucide-react';
import { ROTAS } from '../../app/rotas';
import { AvisoEtapa } from '../../componentes/ui/AvisoEtapa';
import { CabecalhoPagina } from '../../componentes/ui/CabecalhoPagina';
import { Cartao } from '../../componentes/ui/Cartao';
import { Selo } from '../../componentes/ui/Selo';

const TIPOS_ACEITOS = [
  { icone: MessageSquareText, titulo: 'Prints do WhatsApp', formatos: 'PNG, JPG, WEBP' },
  { icone: MonitorSmartphone, titulo: 'Capturas de sistemas bancários', formatos: 'PNG, JPG, WEBP' },
  { icone: FileText, titulo: 'Documentos', formatos: 'PDF' },
  { icone: FileImage, titulo: 'Fotos de documentos', formatos: 'PNG, JPG' },
];

const TRATAMENTO = [
  { icone: Lock, texto: 'Arquivos armazenados fora do repositório, com acesso restrito à equipe autorizada.' },
  { icone: Fingerprint, texto: 'Cada arquivo recebe hash SHA-256 para rastreabilidade e detecção de duplicidade.' },
  { icone: FileText, texto: 'A leitura por IA gera um rascunho: dados ilegíveis ou ausentes ficam sinalizados, nunca presumidos.' },
];

export function PaginaImportacao() {
  return (
    <>
      <CabecalhoPagina titulo={ROTAS.importacao.titulo} descricao={ROTAS.importacao.descricao} />

      <AvisoEtapa>
        <strong className="font-semibold">Envio ainda não habilitado.</strong> O recebimento de arquivos e a leitura
        assistida por IA serão implementados na próxima etapa.
      </AvisoEtapa>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div
            aria-disabled
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-marca-200 bg-white px-6 py-14 text-center"
          >
            <div className="flex size-14 items-center justify-center rounded-full bg-marca-50 text-marca-600">
              <UploadCloud className="size-7" aria-hidden />
            </div>
            <p className="mt-4 text-base font-semibold text-slate-900">Arraste os arquivos para cá</p>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Prints do WhatsApp, PDFs e capturas dos sistemas bancários do mesmo cliente.
            </p>
            <div className="mt-4">
              <Selo tom="destaque">Disponível na próxima etapa</Selo>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {TIPOS_ACEITOS.map(({ icone: Icone, titulo, formatos }) => (
              <div key={titulo} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Icone className="size-5" aria-hidden />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{titulo}</p>
                  <p className="text-xs text-slate-500">{formatos}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Cartao titulo="Como os documentos serão tratados">
          <ul className="space-y-4">
            {TRATAMENTO.map(({ icone: Icone, texto }) => (
              <li key={texto} className="flex gap-3 text-sm text-slate-600">
                <Icone className="mt-0.5 size-4 shrink-0 text-marca-600" aria-hidden />
                {texto}
              </li>
            ))}
          </ul>
        </Cartao>
      </div>
    </>
  );
}
