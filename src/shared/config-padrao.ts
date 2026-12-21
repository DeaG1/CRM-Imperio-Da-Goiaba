/** Metas, limites e listas padrão (usado pelo servidor e pela interface). */
export const CONFIG_PADRAO = {
  metas: {
    perdaMax: 10, // % — na meta até aqui
    perdaAlerta: 15, // % — amarelo até aqui; acima, vermelho
    markupMin: 60, // %
    minimercadosMeta: 35,
    minimercadosAlerta: 25,
    minimercadosEquilibrio: 20, // ponto de equilíbrio
    ticketMesMin: 3500, // R$ por minimercado/mês (meta: mín–máx)
    ticketMesMax: 3800,
    ticketMesAlerta: 3000,
    ticketEntregaMin: 430, // R$ por entrega
    ticketEntregaRisco: 150,
    inadMax: 1, // %
    inadAlerta: 2,
    giroMaxDias: 4,
    cicloMaxDias: 13,
    cicloAlertaDias: 16,
    variacaoAlerta: 4, // % de variação de preço de compra
    variacaoRisco: 7,
    concentracaoMax: 15, // % do faturamento num cliente só
    cenarioPessimista: 0.55, // multiplicadores do lucro nos cenários
    cenarioOtimista: 1.5,
  },
  rotas: ['Sul A', 'Leste B', 'Norte C', 'Oeste D'],
  empresa: { nome: 'Império da Goiaba' },
  // etiquetas: quem embala (sai na etiqueta de rastreabilidade) e o tamanho do rolo da impressora
  etiqueta: {
    // padrão = etiqueta que a Império já usava (foto enviada pela Keila em 21/12/2026)
    empresa: 'Capital da Goiaba', endereco: 'Rod PR 218, KM20, S/N', bairro: 'Bairro Matão', cidade: 'Carlópolis - PR',
    cep: '86420-000', tel: '(43) 99928-5237',
    fruta: 'Goiaba Vermelha', // nome que sai na etiqueta de rastreio (vazio = nome do produto)
    textoLegal: 'Produto isento de validade de acordo com a portaria MAPA 458 de 21/07/2022 e RDC 727 de 01/07/22\nProduto com informação nutricional voluntária conforme IN 75/2020',
    largura: 50, altura: 50, colunas: 2, espaco: 3, margem: 1, // mm
  },
};
export type Config = typeof CONFIG_PADRAO;
export type Metas = Config['metas'];
