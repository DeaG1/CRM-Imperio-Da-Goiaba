// Não vem do design: impressão de etiquetas (produto e rastreabilidade) na térmica do cliente.
// A lógica do desenho e do código de barras fica em src/shared/etiquetas.ts.
'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import type { Vals } from '../types';
import { api } from '../api';
import {
  CAMPOS_ETIQUETA, CAMPOS_PADRAO, NOMES_TIPO, documentoImpressao, htmlEtiqueta, normalizarEan,
  type CamposEtiqueta, type EmpresaEtiqueta, type TipoEtiqueta,
} from '@/shared/etiquetas';

const label: CSSProperties = { fontSize: '11.5px', fontWeight: 600, color: '#4f5e54', marginBottom: '5px', display: 'block' };
const campo: CSSProperties = {
  width: '100%', padding: '9px 11px', border: '1px solid #d3dbcf', borderRadius: '8px', fontSize: '13px',
  fontFamily: "'Inter',sans-serif", color: '#16241b', background: '#fff', boxSizing: 'border-box',
};
const cartao: CSSProperties = { background: '#fff', border: '1px solid #e7ece3', borderRadius: '13px', padding: '18px 20px' };
const botao: CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#1d7a3e', color: '#fff', border: 'none',
  borderRadius: '9px', padding: '10px 18px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter',sans-serif",
};
const botaoClaro: CSSProperties = { ...botao, background: '#fff', color: '#1d7a3e', border: '1px solid #cfe3d3' };
const aviso: CSSProperties = { background: '#fdf6e3', border: '1px solid #f0dfae', borderRadius: '9px', padding: '9px 12px', fontSize: '12px', color: '#8a5a00' };

const OUTRO = '__outro';

/** Imprime sem trocar de página: o documento vai para um iframe escondido. */
function imprimir(html: string) {
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  Object.assign(f.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  document.body.appendChild(f);
  const doc = f.contentWindow!.document;
  doc.open(); doc.write(html); doc.close();
  setTimeout(() => {
    f.contentWindow!.focus();
    f.contentWindow!.print();
    setTimeout(() => f.remove(), 1000);
  }, 250);
}

export function Etiquetas({ ui }: { ui: Vals }) {
  const E = ui.etq;
  const [tipo, setTipo] = useState<TipoEtiqueta>('produto');
  const [produtoId, setProdutoId] = useState<string>(E.produtos[0] ? String(E.produtos[0].id) : '');
  const [entradaSel, setEntradaSel] = useState<string>(''); // '' = automática (última entrada do produto)
  const [fornecedorId, setFornecedorId] = useState<string>('');
  const [clienteId, setClienteId] = useState<string>('');
  const [emb, setEmb] = useState<string>(E.hoje);
  const [qtd, setQtd] = useState<string>('2');
  const [campos, setCampos] = useState<CamposEtiqueta>(CAMPOS_PADRAO);
  const [cfgAberta, setCfgAberta] = useState(false);
  const [cfg, setCfg] = useState<EmpresaEtiqueta>(E.config);
  const [salvando, setSalvando] = useState(false);

  const produto = E.produtos.find((p) => String(p.id) === produtoId) || null;
  // entradas (lotes) que trouxeram este produto, da mais recente para a mais antiga
  const lotes = useMemo(() => !produto ? [] : E.entradas
    .filter((en) => (en.itens || []).some((i) => String(i.produtoId) === String(produto.id)))
    .slice().sort((a, b) => String(b.data).localeCompare(String(a.data)) || String(b.id).localeCompare(String(a.id)))
    .slice(0, 40), [E.entradas, produto]);
  const loteEscolhido = entradaSel === OUTRO ? null
    : (entradaSel ? lotes.find((l) => String(l.id) === entradaSel) : lotes[0]) || null;
  const produtorDoLote = loteEscolhido
    ? E.fornecedores.find((f) => String(f.id) === String(loteEscolhido.fornecedorId) || f.nome === loteEscolhido.fornecedor) || { nome: loteEscolhido.fornecedor, regiao: '' }
    : null;
  const marcados = produto ? E.fornecedores.filter((f) => (f.produtos || []).includes(produto.nome)) : [];
  const produtorManual = E.fornecedores.find((f) => String(f.id) === fornecedorId) || null;
  // rastreio: o produtor é escolhido na mão (só a entrada decide quando o lote sai na etiqueta)
  const usaLote = tipo === 'produto' || campos[tipo].includes('lote');
  const produtor = !usaLote || entradaSel === OUTRO || !loteEscolhido ? produtorManual : produtorDoLote;
  // rastreio com fruta fixa (ex.: "Goiaba Vermelha"): não precisa escolher produto
  const fruta = tipo === 'rastreio' ? String(cfg.fruta || '').trim() : '';
  const mostraProduto = !fruta || usaLote;
  const listaProdutores = mostraProduto && marcados.length ? marcados : [...E.fornecedores].sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  const cliente = E.clientes.find((c) => String(c.id) === clienteId) || null;

  const escolherCliente = (id: string) => {
    setClienteId(id);
    const c = E.clientes.find((x) => String(x.id) === id);
    setCampos(c && c.etiquetaCampos ? c.etiquetaCampos : CAMPOS_PADRAO);
  };
  const alternarCampo = (id: string) => setCampos((c) => {
    const lista = c[tipo].includes(id) ? c[tipo].filter((x) => x !== id) : [...c[tipo], id];
    return { ...c, [tipo]: lista };
  });

  const n = Math.max(0, Math.min(500, parseInt(qtd, 10) || 0));
  const dados = produto || fruta ? {
    tipo, campos: campos[tipo], empresa: cfg, emb,
    produto: produto && mostraProduto
      ? { nome: produto.nome, conteudo: produto.conteudo, ean: produto.ean, gluten: produto.gluten, etiquetaTexto: produto.etiquetaTexto }
      : { nome: fruta },
    produtor: produtor ? { nome: produtor.nome, regiao: produtor.regiao || '' } : null,
    lote: usaLote && loteEscolhido ? String(loteEscolhido.id) : '',
  } : null;

  // o que falta para a etiqueta sair completa
  const faltas: string[] = [];
  if (dados) {
    const c = new Set(dados.campos);
    if (tipo === 'produto' && c.has('ean') && !normalizarEan(produto!.ean)) faltas.push('Este produto não tem código de barras. Cadastre em Produtos.');
    if (tipo === 'produto' && c.has('nome') && !produto!.conteudo) faltas.push('Este produto não tem o peso/conteúdo da embalagem (ex.: 400g). Cadastre em Produtos.');
    if (c.has('produtor') && !produtor) faltas.push('Escolha o produtor.');
    if ((c.has('empresa') || c.has('endereco')) && !cfg.empresa) faltas.push('Os dados da empresa da etiqueta ainda não foram preenchidos (botão "Dados da empresa e do rolo").');
    if (c.has('lote') && !loteEscolhido) faltas.push('Sem entrada escolhida, o lote não sai na etiqueta.');
  }

  const salvarCamposCliente = async () => {
    if (!cliente) return;
    setSalvando(true);
    try {
      await api('PUT', '/api/clientes/' + cliente.id, { ...cliente, etiquetaCampos: campos });
      await E.recarregar();
      E.avisar('Campos da etiqueta salvos para ' + cliente.nome + '.', 'ok');
    } catch (e) { E.avisar(e); } finally { setSalvando(false); }
  };
  const salvarCfg = async () => {
    setSalvando(true);
    try {
      const config = await api('PUT', '/api/configuracoes', { etiqueta: cfg });
      E.aplicarConfig(config);
      setCfg(config.etiqueta);
      setCfgAberta(false);
      E.avisar('Dados da etiqueta salvos.', 'ok');
    } catch (e) { E.avisar(e); } finally { setSalvando(false); }
  };
  const mudarCfg = (k: keyof EmpresaEtiqueta, v: string) =>
    setCfg((c) => ({ ...c, [k]: typeof CONFIG_NUM[k] === 'number' ? (v === '' ? '' : Number(v.replace(',', '.'))) : v }) as EmpresaEtiqueta);

  return (
    <div style={{ maxWidth: '1180px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: '20px', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: '16px' }}>
        <div style={cartao}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            {(['produto', 'rastreio'] as TipoEtiqueta[]).map((t) => (
              <button key={t} onClick={() => setTipo(t)} style={{
                flex: 1, padding: '10px', borderRadius: '9px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: "'Inter',sans-serif",
                border: '1px solid ' + (tipo === t ? '#1d7a3e' : '#d3dbcf'), background: tipo === t ? '#eef6ef' : '#fff', color: tipo === t ? '#17642f' : '#435349',
              }}>{NOMES_TIPO[t]}</button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {mostraProduto ? <div>
              <label style={label}>Produto</label>
              <select value={produtoId} onChange={(e) => { setProdutoId(e.target.value); setEntradaSel(''); setFornecedorId(''); }} style={campo}>
                {!E.produtos.length ? <option value="">Nenhum produto cadastrado</option> : null}
                {E.produtos.map((p) => <option key={p.id} value={String(p.id)}>{p.nome}{p.conteudo ? ' ' + p.conteudo : ''}</option>)}
              </select>
            </div> : null}
            <div>
              <label style={label}>Cliente (campos que ele exige)</label>
              <select value={clienteId} onChange={(e) => escolherCliente(e.target.value)} style={campo}>
                <option value="">Padrão (sem cliente)</option>
                {E.clientes.map((c) => <option key={c.id} value={String(c.id)}>{c.nome}{c.etiquetaCampos ? ' ✓' : ''}</option>)}
              </select>
            </div>
            {usaLote ? <div>
              <label style={label}>Lote (entrada do produtor)</label>
              <select value={entradaSel} onChange={(e) => setEntradaSel(e.target.value)} style={campo}>
                {lotes.length ? <option value="">Última entrada · {lotes[0].fornecedor} · {String(lotes[0].data).split('-').reverse().join('/')}</option> : <option value="">Nenhuma entrada deste produto</option>}
                {lotes.map((l) => <option key={l.id} value={String(l.id)}>{l.id} · {l.fornecedor} · {String(l.data).split('-').reverse().join('/')}</option>)}
                <option value={OUTRO}>Outro produtor (sem entrada)</option>
              </select>
            </div> : null}
            <div>
              <label style={label}>Produtor</label>
              {!usaLote || entradaSel === OUTRO || !loteEscolhido ? (
                <select value={fornecedorId} onChange={(e) => setFornecedorId(e.target.value)} style={campo}>
                  <option value="">Escolha…</option>
                  {listaProdutores.map((f) => <option key={f.id} value={String(f.id)}>{f.nome}</option>)}
                </select>
              ) : (
                <input value={produtor ? produtor.nome : ''} readOnly style={{ ...campo, background: '#f4f7f1', color: '#435349' }} title="Vem da entrada escolhida" />
              )}
            </div>
            {campos[tipo].includes('emb') ? <div>
              <label style={label}>Data de embalagem</label>
              <input type="date" value={emb} onChange={(e) => setEmb(e.target.value)} style={campo} />
            </div> : null}
            <div>
              <label style={label}>Quantidade de etiquetas</label>
              <input type="number" min={1} max={500} value={qtd} onChange={(e) => setQtd(e.target.value)} style={campo} />
            </div>
          </div>
        </div>

        <div style={cartao}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ flex: 1, fontSize: '13px', fontWeight: 700, color: '#0f2a18' }}>
              O que sai na etiqueta{cliente ? <span style={{ fontWeight: 500, color: '#66756a' }}> · {cliente.nome}</span> : null}
            </div>
            {cliente && E.isAdmin ? (
              <button onClick={salvarCamposCliente} disabled={salvando} style={{ ...botaoClaro, padding: '7px 12px', fontSize: '12px' }}>
                Salvar para este cliente
              </button>
            ) : null}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
            {CAMPOS_ETIQUETA[tipo].map((c) => {
              const on = campos[tipo].includes(c.id);
              return (
                <button key={c.id} onClick={() => alternarCampo(c.id)} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: '20px', padding: '7px 13px', fontSize: '12.5px', cursor: 'pointer', fontFamily: "'Inter',sans-serif",
                  border: '1px solid ' + (on ? '#e3b341' : '#d3dbcf'), background: on ? '#eef6ef' : '#fff', color: on ? '#17642f' : '#435349', fontWeight: on ? 700 : 500,
                }}>
                  <span style={{ width: '9px', fontSize: '11px', color: '#1d7a3e' }}>{on ? '✓' : ''}</span>{c.nome}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: '11.5px', color: '#66756a', marginTop: '10px' }}>
            Escolhendo um cliente, entram os campos salvos para ele. Marque o que ele exige e clique em &quot;Salvar para este cliente&quot;.
          </div>
        </div>

        {E.isAdmin ? (
          <div style={cartao}>
            <button onClick={() => setCfgAberta((v) => !v)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: '13px', fontWeight: 700, color: '#0f2a18', fontFamily: "'Inter',sans-serif" }}>
              {cfgAberta ? '▾' : '▸'} Dados da empresa e do rolo
            </button>
            {cfgAberta ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '14px' }}>
                {([['empresa', 'Nome na etiqueta (ex.: Capital da Goiaba)'], ['endereco', 'Endereço'], ['bairro', 'Bairro'], ['cidade', 'Cidade - UF'], ['cep', 'CEP'], ['tel', 'Telefone'], ['fruta', 'Fruta na etiqueta de rastreio (vazio = nome do produto)']] as [keyof EmpresaEtiqueta, string][]).map(([k, t]) => (
                  <div key={k}>
                    <label style={label}>{t}</label>
                    <input value={String(cfg[k] ?? '')} onChange={(e) => mudarCfg(k, e.target.value)} style={campo} />
                  </div>
                ))}
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={label}>Textos legais padrão (vale para produto sem texto próprio)</label>
                  <textarea value={cfg.textoLegal} onChange={(e) => mudarCfg('textoLegal', e.target.value)} rows={3} style={{ ...campo, resize: 'vertical' }} />
                </div>
                <div style={{ gridColumn: '1/-1', display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '10px' }}>
                  {([['largura', 'Largura (mm)'], ['altura', 'Altura (mm)'], ['colunas', 'Etiquetas por linha'], ['espaco', 'Espaço entre (mm)'], ['margem', 'Margem esq. (mm)']] as [keyof EmpresaEtiqueta, string][]).map(([k, t]) => (
                    <div key={k}>
                      <label style={label}>{t}</label>
                      <input value={String(cfg[k] ?? '')} onChange={(e) => mudarCfg(k, e.target.value)} inputMode="decimal" style={campo} />
                    </div>
                  ))}
                </div>
                <div style={{ gridColumn: '1/-1', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button onClick={() => { setCfg(E.config); setCfgAberta(false); }} style={botaoClaro}>Cancelar</button>
                  <button onClick={salvarCfg} disabled={salvando} style={botao}>Salvar</button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div style={{ ...cartao, position: 'sticky', top: '0', display: 'grid', gap: '14px' }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f2a18' }}>Pré-visualização</div>
        <div style={{ display: 'flex', justifyContent: 'center', background: '#f4f7f1', borderRadius: '10px', padding: '18px 0' }}>
          {dados ? (
            <div style={{ boxShadow: '0 2px 10px rgba(15,42,24,0.15)', zoom: 1.45 }} dangerouslySetInnerHTML={{ __html: htmlEtiqueta(dados) }} />
          ) : <div style={{ fontSize: '12.5px', color: '#66756a' }}>Cadastre um produto para gerar etiquetas.</div>}
        </div>
        {faltas.map((f) => <div key={f} style={aviso}>{f}</div>)}
        <button disabled={!dados || n < 1} onClick={() => dados && imprimir(documentoImpressao(dados, n))} style={{ ...botao, justifyContent: 'center', opacity: !dados || n < 1 ? 0.5 : 1 }}>
          Imprimir {n} etiqueta{n === 1 ? '' : 's'}
        </button>
        <div style={{ fontSize: '11.5px', color: '#66756a', lineHeight: 1.5 }}>
          Saem {Math.max(1, Math.round(cfg.colunas || 1))} por linha, no tamanho {cfg.largura}×{cfg.altura} mm. Na primeira vez, escolha a
          impressora de etiquetas na janela de impressão e deixe as margens em &quot;Nenhuma&quot;.
        </div>
      </div>
    </div>
  );
}

const CONFIG_NUM: Record<keyof EmpresaEtiqueta, string | number> = {
  empresa: '', endereco: '', bairro: '', cidade: '', cep: '', tel: '', fruta: '', textoLegal: '',
  largura: 0, altura: 0, colunas: 0, espaco: 0, margem: 0,
};
