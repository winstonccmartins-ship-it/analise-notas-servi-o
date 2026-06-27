export interface SampleNfse {
  id: string;
  title: string;
  description: string;
  scenario: string;
  text: string;
}

export const samples: SampleNfse[] = [
  {
    id: "simples-nacional",
    title: "Caso 1: Prestador Simples Nacional",
    description: "Serviço de Desenvolvimento de Software. Prestador optante pelo Simples Nacional.",
    scenario: "Pela LC 123/2006, empresas do Simples Nacional não sofrem retenção de IRRF e CSRF na fonte. O tomador de serviços reteve indevidamente PIS/COFINS/CSLL (4.65%), gerando uma inconsistência fiscal.",
    text: `PREFEITURA MUNICIPAL DE SÃO PAULO
NOTA FISCAL ELETRÔNICA DE SERVIÇOS - NFS-e
Número da Nota: 20260401
Código de Verificação: ABC8-XYZ9
Data de Emissão: 15/06/2026 às 14:30

PRESTADOR DE SERVIÇOS:
Razão Social: TECHNOVA SISTEMAS LTDA
CNPJ: 12.345.678/0001-90
Inscrição Municipal: 9.876.543-2
Endereço: Avenida Paulista, 1000 - Bela Vista, São Paulo - SP
Opção pelo Simples Nacional: Sim (Alíquota do ISS inclusa no Simples: 2.01%)

TOMADOR DE SERVIÇOS:
Razão Social: GRANDES EMPREENDIMENTOS S.A.
CNPJ: 98.765.432/0001-10
Endereço: Rua Funchal, 200 - Vila Olímpia, São Paulo - SP

DISCRIMINAÇÃO DOS SERVIÇOS:
Prestação de serviços de desenvolvimento, customização e suporte de software de gestão empresarial, referente às horas trabalhadas na sprint de Junho/2026.
Código de Serviço Nacional (LC 116): 1.01 - Análise e desenvolvimento de sistemas.

VALOR TOTAL DO SERVIÇO: R$ 10.000,00

RETENÇÕES TRIBUTÁRIAS:
- ISS: R$ 0,00 (Recolhimento pelo Simples Nacional pelo Prestador)
- INSS: R$ 0,00
- IRRF: R$ 0,00
- PIS/COFINS/CSLL (CSRF): R$ 465,00 (REMIDO/RETIDO PELO TOMADOR)

VALOR LÍQUIDO DA NOTA: R$ 9.535,00`
  },
  {
    id: "consultoria-federal",
    title: "Caso 2: Consultoria Empresarial (Retenção Padrão)",
    description: "Consultoria financeira de grande porte. Regime Lucro Presumido.",
    scenario: "Serviços profissionais estão sujeitos à retenção de IRRF (1,5% - Art. 714 RIR/2018) e CSRF (4,65% - Art. 30 Lei 10.833/2003). Não há retenção de INSS pois não envolve cessão de mão de obra.",
    text: `PREFEITURA MUNICIPAL DE RIO DE JANEIRO
NOTA FISCAL DE SERVIÇOS ELETRÔNICA - NFS-e
Número da Nota: 4059
Código de Verificação: VERIF-9988
Data de Emissão: 10/06/2026 às 10:00

PRESTADOR DE SERVIÇOS:
Razão Social: VALOR EXCELÊNCIA CONSULTORIA FINANCEIRA LTDA
CNPJ: 45.678.901/0001-22
Inscrição Municipal: 1.234.567-8
Endereço: Avenida Rio Branco, 120 - Centro, Rio de Janeiro - RJ
Optante pelo Simples Nacional: Não (Regime: Lucro Presumido)

TOMADOR DE SERVIÇOS:
Razão Social: LOGÍSTICA BRASIL LOG S.A.
CNPJ: 11.222.333/0001-44
Endereço: Avenida Brasil, 4500 - Bonsucesso, Rio de Janeiro - RJ

DISCRIMINAÇÃO DOS SERVIÇOS:
Serviços profissionais especializados de assessoria financeira, planejamento estratégico de captação de recursos e valuation corporativo.
Código de Serviço Nacional (LC 116): 17.06 - Assessoria ou consultoria de qualquer natureza.

VALOR TOTAL DO SERVIÇO: R$ 15.000,00

RETENÇÕES DE TRIBUTOS FEDERAIS:
- INSS Retido: R$ 0,00
- IRRF Retido (1,5%): R$ 225,00
- CSRF (PIS/COFINS/CSLL) Retido (4,65%): R$ 697,50

VALOR LÍQUIDO DA NOTA: R$ 14.077,50`
  },
  {
    id: "limite-dispensa",
    title: "Caso 3: Limite de Dispensa (R$ 10)",
    description: "Serviço de tradução técnica de R$ 180,00. Retenção dispensada por valor mínimo.",
    scenario: "Segundo a Lei 9.430/1996 e Lei 10.833/2003, as retenções de IRRF e CSRF são dispensadas caso o imposto retido seja menor ou igual a R$ 10,00. Aqui, os impostos calculados seriam R$ 2,70 e R$ 8,37. A nota deve destacar as retenções zeradas.",
    text: `PREFEITURA MUNICIPAL DE BELO HORIZONTE
NOTA FISCAL DE SERVIÇOS ELETRÔNICA - NFS-e
Número da Nota: 882
Código de Verificação: BH-4455-88
Data de Emissão: 18/06/2026 às 11:15

PRESTADOR DE SERVIÇOS:
Razão Social: TRADUÇÕES GLOBAIS LTDA
CNPJ: 33.444.555/0001-66
Inscrição Municipal: 887.654/32
Endereço: Rua da Bahia, 500 - Lourdes, Belo Horizonte - MG
Optante pelo Simples Nacional: Não (Regime: Lucro Presumido)

TOMADOR DE SERVIÇOS:
Razão Social: CONSTRUTORA MINAS LTDA
CNPJ: 55.666.777/0001-88
Endereço: Avenida do Contorno, 3000 - Savassi, Belo Horizonte - MG

DISCRIMINAÇÃO DOS SERVIÇOS:
Tradução técnica de manual de engenharia do inglês para o português, totalizando 40 páginas.
Código de Serviço Nacional (LC 116): 17.02 - Datilografia, digitação, estenografia, expediente, secretaria em geral, resposta audível, redação, edição, interpretação, tradução e congêneres.

VALOR TOTAL DO SERVIÇO: R$ 180,00

RETENÇÕES FEDERAIS:
- IRRF: R$ 2,70 (Destacado indevidamente pelo prestador!)
- CSRF (PIS/COFINS/CSLL): R$ 0,00 (Dispensado por limite legal inferior a R$ 10,00)

VALOR LÍQUIDO DA NOTA: R$ 177,30`
  },
  {
    id: "limpeza-mao-de-obra",
    title: "Caso 4: Limpeza e Conservação (INSS 11% + Federais)",
    description: "Serviço de limpeza com cessão de mão de obra de R$ 8.000,00.",
    scenario: "O serviço de limpeza executado de forma contínua exige retenção previdenciária de 11% do INSS (IN RFB 2.110/2022), IRRF de 1,0% (Art. 716 RIR/2018) e CSRF de 4,65% (Lei 10.833/2003).",
    text: `PREFEITURA MUNICIPAL DE PORTO ALEGRE
NOTA FISCAL DE SERVIÇOS ELETRÔNICA - NFS-e
Número da Nota: 12540
Código de Verificação: POA-9090
Data de Emissão: 22/06/2026 às 08:30

PRESTADOR DE SERVIÇOS:
Razão Social: BRILHO EXTREMO LIMPEZA E PORTARIA LTDA
CNPJ: 77.888.999/0001-00
Inscrição Municipal: 443.210-9
Endereço: Avenida Ipiranga, 2500 - Santana, Porto Alegre - RS
Optante pelo Simples Nacional: Não (Regime: Lucro Presumido)

TOMADOR DE SERVIÇOS:
Razão Social: INDÚSTRIA METALÚRGICA SUL S.A.
CNPJ: 88.999.000/0001-11
Endereço: Avenida Sertório, 5000 - Sarandi, Porto Alegre - RS

DISCRIMINAÇÃO DOS SERVIÇOS:
Prestação de serviços contínuos de limpeza de escritórios, recepção e galpão fabril, com fornecimento de 3 auxiliares de limpeza terceirizados durante o período de Maio/2026.
Código de Serviço Nacional (LC 116): 7.10 - Limpeza, manutenção e conservação de vias e logradouros públicos, imóveis, chaminés, piscinas, parques, jardins e congêneres.

VALOR TOTAL DO SERVIÇO: R$ 8.000,00

RETENÇÕES:
- INSS Retido (11% sobre R$ 8.000,00): R$ 880,00
- IRRF Retido (1,0%): R$ 80,00
- CSRF Retido (4,65%): R$ 372,00

VALOR LÍQUIDO DA NOTA: R$ 6.668,00`
  }
];
