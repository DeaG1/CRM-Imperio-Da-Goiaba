// Não vem do design: baixa única para receber venda, pagar compra e pagar conta (diária/custo).
// Toda baixa informa data, forma e a conta (banco ou caixa) por onde o dinheiro passou.
'use client';

import type { CSSProperties } from 'react';
import type { Vals } from '../types';

const label: CSSProperties = { fontSize: '11.5px', fontWeight: 600, color: '#4f5e54', marginBottom: '5px', display: 'block' };
const campo: CSSProperties = {
  width: '100%', padding: '9px 11px', border: '1px solid #d3dbcf', borderRadius: '8px', fontSize: '13px',
  fontFamily: "'Inter',sans-serif", color: '#16241b', background: '#fff', boxSizing: 'border-box',
};
const FORMAS = ['PIX', 'Boleto', 'Dinheiro', 'Cartão de crédito', 'Cartão de débito', 'Transferência', 'Prazo'];

export function BaixaForm({ ui }: { ui: Vals }) {
  const receber = ui.baixaRecebimento;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <div>
        <label style={label}>{receber ? 'Data do recebimento' : 'Data do pagamento'}</label>
        <input type="date" data-field="dataPag" value={ui.draft.dataPag ?? ''} onChange={ui.updateDraft} style={campo} />
      </div>
      <div>
        <label style={label}>Forma</label>
        <select data-field="forma" value={ui.draft.forma ?? 'PIX'} onChange={ui.updateDraft} style={campo}>
          {FORMAS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>
      <div>
        <label style={label}>{receber ? 'Conta que recebeu' : 'Conta de onde saiu'}</label>
        <select data-field="bancoId" value={ui.draft.bancoId ?? ''} onChange={ui.updateDraft} style={campo}>
          <option value="">{ui.caixaOpcao || 'Caixa (dinheiro)'}</option>
          {(ui.bancoOptions || []).map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
        </select>
      </div>
      {receber ? (
        <div style={{ border: '1px solid #e7ece3', borderRadius: '10px', padding: '12px 13px', display: 'grid', gap: '10px' }}>
          <div>
            <label style={label}>Desconto por antecipação (opcional)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select data-field="antecipTipo" value={ui.draft.antecipTipo ?? 'R$'} onChange={ui.updateDraft} style={{ ...campo, width: '80px' }}>
                <option value="R$">R$</option>
                <option value="%">%</option>
              </select>
              <input data-field="antecipInput" value={ui.draft.antecipInput ?? ''} onChange={ui.updateDraft} inputMode="decimal"
                placeholder={ui.draft.antecipTipo === '%' ? '0' : '0,00'}
                style={{ ...campo, textAlign: 'right', fontVariantNumeric: 'tabular-nums', borderColor: ui.baixaDescontoMaior ? '#d6334a' : '#d3dbcf' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', rowGap: '4px', fontSize: '13px', fontVariantNumeric: 'tabular-nums' }}>
            <span style={{ color: '#66756a' }}>Valor da venda</span>
            <span style={{ textAlign: 'right', color: '#16241b' }}>{ui.baixaVenda}</span>
            <span style={{ color: '#66756a' }}>Desconto por antecipação</span>
            <span style={{ textAlign: 'right', color: ui.baixaTemDesconto ? '#b3283d' : '#66756a' }}>− {ui.baixaDesconto}</span>
            <span style={{ fontWeight: 700, color: '#0f2a18', borderTop: '1px solid #e7ece3', paddingTop: '6px' }}>Valor recebido</span>
            <span style={{ textAlign: 'right', fontWeight: 700, fontSize: '15px', color: '#0f2a18', borderTop: '1px solid #e7ece3', paddingTop: '6px' }}>{ui.baixaRecebido}</span>
          </div>
          {ui.baixaDescontoMaior ? (
            <div role="alert" style={{ fontSize: '12px', color: '#b3283d' }}>O desconto não pode ser maior que o valor da venda.</div>
          ) : null}
        </div>
      ) : null}
      <div style={{ background: '#eef6ef', border: '1px solid #cfe3d3', borderRadius: '9px', padding: '10px 13px', fontSize: '12px', color: '#17642f', lineHeight: 1.5 }}>
        {receber ? (
          <>Ao salvar, a venda fica <strong>Paga</strong> e o <strong>valor recebido</strong> (venda − desconto por antecipação) <strong>entra no saldo da conta</strong> escolhida. O desconto vai para o Financeiro como custo.</>
        ) : (
          <>Ao salvar, fica <strong>Paga</strong>, o valor <strong>sai do saldo da conta</strong> escolhida e entra no fluxo de caixa na data do pagamento.</>
        )}
      </div>
    </div>
  );
}
