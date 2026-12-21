/**
 * Etiquetas (impressora térmica, ex.: Bematech L42 Pro, rolo de 2 colunas 5×5 cm).
 *
 * Dois tipos:
 *  - "produto": textos legais, aviso de glúten, data de embalagem, código de barras, nome e peso
 *    (modelo: etiqueta da lichia que o cliente enviou);
 *  - "rastreio": empresa embaladora, endereço, telefone, produto e produtor
 *    (rastreabilidade de vegetais frescos — INC MAPA/Anvisa nº 2/2018).
 *
 * Cada cliente pode exigir campos diferentes: `CAMPOS_PADRAO` vale quando o cliente
 * não tem os dele salvos. Este arquivo não usa DOM: o servidor importa a validação do EAN.
 */

export type TipoEtiqueta = 'produto' | 'rastreio';
export type CamposEtiqueta = { produto: string[]; rastreio: string[] };

export const CAMPOS_ETIQUETA: Record<TipoEtiqueta, { id: string; nome: string }[]> = {
  produto: [
    { id: 'textoLegal', nome: 'Textos legais (validade, nutricional)' },
    { id: 'gluten', nome: 'Aviso de glúten' },
    { id: 'emb', nome: 'Data de embalagem' },
    { id: 'ean', nome: 'Código de barras' },
    { id: 'nome', nome: 'Nome e peso do produto' },
    { id: 'produtor', nome: 'Produtor' },
    { id: 'empresa', nome: 'Nome da empresa' },
    { id: 'lote', nome: 'Lote (nº da entrada)' },
  ],
  rastreio: [
    { id: 'empresa', nome: 'Nome da empresa' },
    { id: 'endereco', nome: 'Endereço, cidade e CEP' },
    { id: 'tel', nome: 'Telefone' },
    { id: 'produto', nome: 'Fruta / produto' },
    { id: 'produtor', nome: 'Produtor' },
    { id: 'regiao', nome: 'Região/cidade do produtor' },
    { id: 'emb', nome: 'Data de embalagem' },
    { id: 'lote', nome: 'Lote (nº da entrada)' },
  ],
};

/** O que sai quando o cliente não tem campos próprios (igual às etiquetas de exemplo). */
export const CAMPOS_PADRAO: CamposEtiqueta = {
  produto: ['textoLegal', 'gluten', 'emb', 'ean', 'nome'],
  rastreio: ['empresa', 'endereco', 'tel', 'produto', 'produtor'],
};

export const NOMES_TIPO: Record<TipoEtiqueta, string> = {
  produto: 'Etiqueta do produto',
  rastreio: 'Etiqueta de rastreabilidade (produtor)',
};

// ------------------------------------------------------------------ EAN-13

const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
const PARIDADE = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** Dígito verificador dos 12 primeiros dígitos. */
export function digitoEan(doze: string): number {
  let soma = 0;
  for (let i = 0; i < 12; i++) soma += Number(doze[i]) * (i % 2 === 0 ? 1 : 3);
  return (10 - (soma % 10)) % 10;
}

/**
 * Normaliza um código digitado: aceita 13 dígitos com verificador certo, ou 12 (o verificador
 * é calculado). Vazio é válido (produto sem código). Devolve null se for inválido.
 */
export function normalizarEan(v: unknown): string | null {
  const s = String(v ?? '').replace(/\D/g, '');
  if (!s) return '';
  if (s.length === 12) return s + digitoEan(s);
  if (s.length === 13 && digitoEan(s.slice(0, 12)) === Number(s[12])) return s;
  return null;
}

/** Os 95 módulos (1 = barra) de um EAN-13 válido. */
export function modulosEan(ean: string): string {
  const d = ean.split('').map(Number);
  const par = PARIDADE[d[0]];
  let m = '101';
  for (let i = 1; i <= 6; i++) m += (par[i - 1] === 'L' ? L : G)[d[i]];
  m += '01010';
  for (let i = 7; i <= 12; i++) m += R[d[i]];
  return m + '101';
}

/** Largura de uma barra: 0,375 mm = 3 pontos exatos numa térmica de 203 dpi (ex.: Bematech L42 Pro). */
export const MODULO_MM = 0.375;
const QUIET = 11; // margem branca obrigatória de cada lado, em barras

/** SVG do código de barras (as barras de guarda descem um pouco, como no padrão). */
export function svgEan(ean: string, alturaMm = 9): string {
  const m = modulosEan(ean);
  const guarda = new Set([0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94]);
  const total = m.length + 2 * QUIET;
  let barras = '';
  // barras vizinhas viram um retângulo só (sem fresta entre elas na impressão)
  for (let i = 0; i < m.length; i++) {
    if (m[i] !== '1') continue;
    let j = i; while (j + 1 < m.length && m[j + 1] === '1') j++;
    const longa = guarda.has(i);
    barras += `<rect x="${i + QUIET}" y="0" width="${j - i + 1}" height="${longa ? 54 : 50}"/>`;
    i = j;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} 54" preserveAspectRatio="none" shape-rendering="crispEdges" `
    + `style="display:block;width:${(total * MODULO_MM).toFixed(3)}mm;height:${alturaMm}mm;margin:0 auto" fill="#000">${barras}</svg>`;
}

// ------------------------------------------------------------------ desenho

export type EmpresaEtiqueta = {
  empresa: string; endereco: string; bairro: string; cidade: string; cep: string; tel: string; fruta?: string;
  textoLegal: string; largura: number; altura: number; colunas: number; espaco: number; margem: number;
};

export type DadosEtiqueta = {
  tipo: TipoEtiqueta;
  campos: string[];
  empresa: EmpresaEtiqueta;
  produto: { nome: string; conteudo?: string; ean?: string; gluten?: string; etiquetaTexto?: string };
  produtor?: { nome: string; regiao?: string } | null;
  emb: string; // AAAA-MM-DD
  lote?: string;
};

const esc = (v: unknown) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dataBR = (iso: string) => {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
};
const linha = (txt: string, estilo: string) => (txt ? `<div style="${estilo}">${esc(txt)}</div>` : '');

/** HTML de UMA etiqueta, em milímetros (o mesmo na pré-visualização e na impressão). */
export function htmlEtiqueta(d: DadosEtiqueta): string {
  const c = new Set(d.campos);
  const e = d.empresa;
  const caixa = `width:${e.largura}mm;height:${e.altura}mm;box-sizing:border-box;padding:2mm 2.2mm;overflow:hidden;`
    + 'display:flex;flex-direction:column;background:#fff;color:#000;';
  if (d.tipo === 'produto') {
    const p = d.produto;
    const texto = (p.etiquetaTexto || '').trim() || e.textoLegal;
    const ean = normalizarEan(p.ean);
    const partes = [
      c.has('empresa') ? linha(e.empresa.toUpperCase(), 'font-weight:700;font-size:2.6mm;text-align:center') : '',
      c.has('textoLegal') && texto ? `<div style="font-size:2.05mm;line-height:1.18;text-align:center;white-space:pre-line">${esc(texto)}</div>` : '',
      c.has('gluten') ? linha(p.gluten === 'sim' ? 'CONTÉM GLÚTEN' : 'NÃO CONTÉM GLÚTEN', 'font-weight:700;font-size:3mm;text-align:center;margin-top:0.6mm') : '',
      c.has('emb') ? linha('EMB: ' + dataBR(d.emb), 'font-weight:700;font-size:3mm;text-align:center') : '',
      c.has('ean') && ean ? `<div style="margin:0.8mm 0 0">${svgEan(ean)}</div><div style="font-size:2.5mm;text-align:center;letter-spacing:0.3mm">${esc(ean)}</div>` : '',
      c.has('nome') ? linha([p.nome.toUpperCase(), p.conteudo || ''].filter(Boolean).join(' '), 'font-weight:700;font-size:3.1mm;text-align:center;margin-top:0.5mm') : '',
      c.has('produtor') && d.produtor ? linha('Produtor: ' + d.produtor.nome, 'font-size:2.4mm;text-align:center') : '',
      c.has('lote') && d.lote ? linha('Lote: ' + d.lote, 'font-size:2.4mm;text-align:center') : '',
    ];
    return `<div style="${caixa}font-family:Arial,Helvetica,sans-serif;justify-content:center;gap:0.2mm">${partes.join('')}</div>`;
  }
  const mono = 'font-size:2.7mm;line-height:1.25;white-space:nowrap;overflow:hidden';
  const partes = [
    c.has('empresa') ? linha(e.empresa.toUpperCase(), 'font-weight:700;font-size:3.5mm;text-align:center;margin-bottom:0.8mm') : '',
    ...(c.has('endereco') ? [
      linha(e.endereco.toUpperCase(), mono), linha(e.bairro.toUpperCase(), mono), linha(e.cidade.toUpperCase(), mono),
      e.cep ? linha('CEP: ' + e.cep, mono) : '',
    ] : []),
    c.has('tel') && e.tel ? linha('TEL: ' + e.tel, mono) : '',
    c.has('produto') ? linha(((e.fruta || '').trim() || d.produto.nome).toUpperCase(), 'font-weight:700;font-size:3.3mm;margin-top:2.2mm') : '',
    c.has('produtor') && d.produtor ? linha(d.produtor.nome.toUpperCase(), 'font-size:3mm;margin-top:1.6mm') : '',
    c.has('regiao') && d.produtor && d.produtor.regiao ? linha(d.produtor.regiao.toUpperCase(), mono) : '',
    c.has('emb') ? linha('EMB: ' + dataBR(d.emb), mono + ';margin-top:0.8mm') : '',
    c.has('lote') && d.lote ? linha('LOTE: ' + d.lote, mono) : '',
  ];
  return `<div style="${caixa}font-family:'Courier New',Courier,monospace">${partes.join('')}</div>`;
}

/**
 * Documento completo para imprimir `qtd` etiquetas iguais: cada "página" é uma linha do rolo
 * (ex.: 2 etiquetas lado a lado). Configure a impressora com esse mesmo tamanho de papel.
 */
export function documentoImpressao(d: DadosEtiqueta, qtd: number): string {
  const e = d.empresa;
  const cols = Math.max(1, Math.round(e.colunas));
  const larguraPagina = cols * e.largura + (cols - 1) * e.espaco + 2 * e.margem;
  const uma = htmlEtiqueta(d);
  const vazia = `<div style="width:${e.largura}mm;height:${e.altura}mm"></div>`;
  let linhas = '';
  for (let i = 0; i < qtd; i += cols) {
    let celulas = '';
    for (let k = 0; k < cols; k++) celulas += i + k < qtd ? uma : vazia;
    linhas += `<div class="linha">${celulas}</div>`;
  }
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Etiquetas</title><style>
@page { size: ${larguraPagina}mm ${e.altura}mm; margin: 0; }
html, body { margin: 0; padding: 0; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.linha { display: flex; gap: ${e.espaco}mm; padding-left: ${e.margem}mm; width: ${larguraPagina}mm; height: ${e.altura}mm;
  box-sizing: border-box; overflow: hidden; break-after: page; page-break-after: always; }
.linha:last-child { break-after: auto; page-break-after: auto; }
</style></head><body>${linhas}</body></html>`;
}
