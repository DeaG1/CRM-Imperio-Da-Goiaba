// Gerado a partir do design (Imperio da Goiaba CRM v2.dc.html); editado à mão: dados da etiqueta.
'use client';

import { Fragment } from 'react';
import type { Vals } from '../types';

export function ProdutoForm({ ui }: { ui: Vals }) {
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
        <div>
          <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#4f5e54", marginBottom: "5px", display: "block" }}>
            Nome do produto
          </label>
          <input data-field="nome" value={ui.draft.nome ?? ''} onChange={ui.updateDraft} placeholder="Ex.: Batata" style={{ width: "100%", padding: "9px 11px", border: "1px solid #d3dbcf", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter',sans-serif", color: "#16241b", background: "#fff", boxSizing: "border-box" }} />
        </div>
        <div>
          <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#4f5e54", marginBottom: "5px", display: "block" }}>
            Unidade padrão
          </label>
          <select data-field="un" value={ui.draft.un ?? ''} onChange={ui.updateDraft} style={{ width: "100%", padding: "9px 11px", border: "1px solid #d3dbcf", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter',sans-serif", color: "#16241b", background: "#fff", boxSizing: "border-box" }}>
            {(ui.unidades || []).map((u, k0) => (
              <Fragment key={k0}>
                <option value={u}>
                  {u}
                </option>
              </Fragment>
            ))}
          </select>
        </div>
        <div style={{ gridColumn: "1/-1", borderTop: "1px solid #e7ece3", paddingTop: "12px", fontSize: "12px", fontWeight: "700", color: "#0f2a18" }}>
          Etiqueta
        </div>
        <div>
          <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#4f5e54", marginBottom: "5px", display: "block" }}>
            Código de barras (EAN-13)
          </label>
          <input data-field="ean" value={ui.draft.ean ?? ''} onChange={ui.updateDraft} inputMode="numeric" placeholder="Ex.: 7898205070125" style={{ width: "100%", padding: "9px 11px", border: "1px solid #d3dbcf", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter',sans-serif", color: "#16241b", background: "#fff", boxSizing: "border-box" }} />
        </div>
        <div>
          <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#4f5e54", marginBottom: "5px", display: "block" }}>
            Peso/conteúdo da embalagem
          </label>
          <input data-field="conteudo" value={ui.draft.conteudo ?? ''} onChange={ui.updateDraft} placeholder="Ex.: 400g" style={{ width: "100%", padding: "9px 11px", border: "1px solid #d3dbcf", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter',sans-serif", color: "#16241b", background: "#fff", boxSizing: "border-box" }} />
        </div>
        <div>
          <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#4f5e54", marginBottom: "5px", display: "block" }}>
            Glúten
          </label>
          <select data-field="gluten" value={ui.draft.gluten ?? 'nao'} onChange={ui.updateDraft} style={{ width: "100%", padding: "9px 11px", border: "1px solid #d3dbcf", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter',sans-serif", color: "#16241b", background: "#fff", boxSizing: "border-box" }}>
            <option value="nao">Não contém glúten</option>
            <option value="sim">Contém glúten</option>
          </select>
        </div>
        <div style={{ gridColumn: "1/-1" }}>
          <label style={{ fontSize: "11.5px", fontWeight: "600", color: "#4f5e54", marginBottom: "5px", display: "block" }}>
            Textos legais deste produto <span style={{ color: "#6b7a6f", fontWeight: "400" }}>(vazio = texto padrão da tela Etiquetas)</span>
          </label>
          <textarea data-field="etiquetaTexto" value={ui.draft.etiquetaTexto ?? ''} onChange={ui.updateDraft} rows={3} style={{ width: "100%", padding: "9px 11px", border: "1px solid #d3dbcf", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter',sans-serif", color: "#16241b", background: "#fff", boxSizing: "border-box", resize: "vertical" }} />
        </div>
        <div style={{ gridColumn: "1/-1", background: "#eef6ef", border: "1px solid #cfe3d3", borderRadius: "9px", padding: "10px 13px", fontSize: "12px", color: "#17642f" }}>
          A{' '}
          <strong>
            unidade padrão
          </strong>
          {' '}já vem selecionada quando você escolher este produto numa entrada ou saída.{' '}
          <strong>
            Preço de compra
          </strong>
          ,{' '}
          <strong>
            venda
          </strong>
          ,{' '}
          <strong>
            markup
          </strong>
          {' '}e{' '}
          <strong>
            % de perda
          </strong>
          {' '}são calculados automaticamente dos lançamentos.
        </div>
      </div>
    </>
  );
}
