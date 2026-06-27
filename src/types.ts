export interface Prestador {
  razao_social: string | null;
  cnpj: string | null;
  inscricao_municipal: string | null;
  endereco: string | null;
  simples_nacional: boolean | null;
}

export interface Tomador {
  razao_social: string | null;
  cnpj: string | null;
  endereco: string | null;
}

export interface RiscoJuridico {
  existe: boolean;
  nivel: 'Baixo' | 'Médio' | 'Alto' | null;
  justificativa: string | null;
}

export interface AnaliseCadastralEExtracao {
  data_base_analise: string;
  numero_nota: string | null;
  codigo_verificacao: string | null;
  data_emissao: string | null;
  municipio_emissor: string | null;
  prestador: Prestador;
  tomador: Tomador;
  descricao_servico: string | null;
  codigo_servico_nacional: string | null;
  valor_total: number | null;
  valor_liquido: number | null;
  risco_juridico: RiscoJuridico;
}

export interface ValidacaoInss {
  retencao_inss: number | null;
  aliquota_inss: number | null;
  base_calculo_inss: number | null;
  justificativa_legal: string | null;
  inconsistencia_detectada: boolean;
}

export interface ValidacaoFederais {
  retencao_irrf: number | null;
  aliquota_irrf: number | null;
  retencao_csrf: number | null;
  aliquota_csrf: number | null;
  dispensa_por_limite_ou_simples: boolean;
  justificativa_legal: string | null;
  inconsistencia_detectada: boolean;
}

export interface NfseAnalysisResponse {
  analise_cadastral_e_extracao: AnaliseCadastralEExtracao;
  validacao_inss: ValidacaoInss;
  validacao_federais: ValidacaoFederais;
}
