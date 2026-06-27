import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit for base64 image uploads
app.use(express.json({ limit: "30mb" }));
app.use(express.urlencoded({ limit: "30mb", extended: true }));

// Helper to check and initialize Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// ---------------------------------------------------------
// Tax Analysis System Response Schema
// ---------------------------------------------------------
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    analise_cadastral_e_extracao: {
      type: Type.OBJECT,
      properties: {
        data_base_analise: {
          type: Type.STRING,
          description: "Data atual da análise (formato AAAA-MM-DD)."
        },
        numero_nota: {
          type: Type.STRING,
          description: "Número da NFS-e. Null se não localizado."
        },
        codigo_verificacao: {
          type: Type.STRING,
          description: "Código de verificação de autenticidade da NFS-e. Null se não localizado."
        },
        data_emissao: {
          type: Type.STRING,
          description: "Data de emissão da NFS-e (formato DD/MM/AAAA). Null se não localizado."
        },
        municipio_emissor: {
          type: Type.STRING,
          description: "Município do prestador / emissor da nota fiscal. Null se não localizado."
        },
        prestador: {
          type: Type.OBJECT,
          properties: {
            razao_social: { type: Type.STRING },
            cnpj: { type: Type.STRING },
            inscricao_municipal: { type: Type.STRING },
            endereco: { type: Type.STRING },
            simples_nacional: {
              type: Type.BOOLEAN,
              description: "true se for optante pelo Simples Nacional, false se não for, null se não for possível determinar."
            }
          },
          required: ["razao_social", "cnpj", "inscricao_municipal", "endereco", "simples_nacional"]
        },
        tomador: {
          type: Type.OBJECT,
          properties: {
            razao_social: { type: Type.STRING },
            cnpj: { type: Type.STRING },
            endereco: { type: Type.STRING }
          },
          required: ["razao_social", "cnpj", "endereco"]
        },
        descricao_servico: {
          type: Type.STRING,
          description: "Resumo da descrição dos serviços prestados destacados na nota fiscal."
        },
        codigo_servico_nacional: {
          type: Type.STRING,
          description: "Código do serviço conforme Lei Complementar 116/03 (ex: 1.01, 7.10, 17.06). Null se não localizado."
        },
        valor_total: {
          type: Type.NUMBER,
          description: "Valor total dos serviços destacados na nota (float)."
        },
        valor_liquido: {
          type: Type.NUMBER,
          description: "Valor líquido final após deduções e retenções destacadas na nota fiscal (float)."
        },
        risco_juridico: {
          type: Type.OBJECT,
          properties: {
            existe: {
              type: Type.BOOLEAN,
              description: "true se houver inconsistências graves que possam gerar autuação fiscal ou responsabilidade solidária, false caso contrário."
            },
            nivel: {
              type: Type.STRING,
              description: "Nível de risco: 'Baixo', 'Médio', 'Alto' ou null se não houver risco."
            },
            justificativa: {
              type: Type.STRING,
              description: "Justificativa detalhada em português sobre os riscos jurídicos ou conformidade tributária detectada."
            }
          },
          required: ["existe", "nivel", "justificativa"]
        }
      },
      required: [
        "data_base_analise", "numero_nota", "codigo_verificacao", "data_emissao",
        "municipio_emissor", "prestador", "tomador", "descricao_servico",
        "codigo_servico_nacional", "valor_total", "valor_liquido", "risco_juridico"
      ]
    },
    validacao_inss: {
      type: Type.OBJECT,
      properties: {
        retencao_inss: {
          type: Type.NUMBER,
          description: "Valor da retenção de INSS destacada na nota. Se não houver, deve ser 0.00 ou null."
        },
        aliquota_inss: {
          type: Type.NUMBER,
          description: "Alíquota aplicada de INSS (ex: 11% ou 3.5%). Se não houver, deve ser 0.00 ou null."
        },
        base_calculo_inss: {
          type: Type.NUMBER,
          description: "Base de cálculo para o INSS. Se não houver, deve ser 0.00 ou null."
        },
        justificativa_legal: {
          type: Type.STRING,
          description: "Justificativa fiscal detalhada em português, citando a IN RFB 2.110/2022 e indicando se a retenção é devida ou dispensada."
        },
        inconsistencia_detectada: {
          type: Type.BOOLEAN,
          description: "true se a retenção destacada difere da retenção legalmente devida ou se faltou destacar a retenção obrigatória; false caso contrário."
        }
      },
      required: ["retencao_inss", "aliquota_inss", "base_calculo_inss", "justificativa_legal", "inconsistencia_detectada"]
    },
    validacao_federais: {
      type: Type.OBJECT,
      properties: {
        retencao_irrf: {
          type: Type.NUMBER,
          description: "Valor da retenção de IRRF destacada na nota. 0.00 ou null se não houver."
        },
        aliquota_irrf: {
          type: Type.NUMBER,
          description: "Alíquota do IRRF (geralmente 1% ou 1.5%). 0.00 ou null se não aplicável."
        },
        retencao_csrf: {
          type: Type.NUMBER,
          description: "Valor da retenção conjunta de CSRF (PIS, COFINS, CSLL) destacada na nota. 0.00 ou null se não houver."
        },
        aliquota_csrf: {
          type: Type.NUMBER,
          description: "Alíquota conjunta da CSRF (geralmente 4.65%, sendo PIS 0.65%, COFINS 3.0%, CSLL 1.0%). 0.00 ou null se não aplicável."
        },
        dispensa_por_limite_ou_simples: {
          type: Type.BOOLEAN,
          description: "true se a retenção for dispensada pelo prestador ser optante do Simples Nacional ou pelo valor do imposto calculado ser menor ou igual a R$ 10,00."
        },
        justificativa_legal: {
          type: Type.STRING,
          description: "Justificativa legal detalhada em português, fundamentada na Lei 10.833/2003 (CSRF), Lei 9.430/1996 e RIR/2018 (IRRF)."
        },
        inconsistencia_detectada: {
          type: Type.BOOLEAN,
          description: "true se houver discrepância entre o destacado e a norma brasileira (ex: retenção feita indevidamente para Simples Nacional, ou falta de retenção devida maior que R$10); false se estiver em conformidade."
        }
      },
      required: [
        "retencao_irrf", "aliquota_irrf", "retencao_csrf", "aliquota_csrf",
        "dispensa_por_limite_ou_simples", "justificativa_legal", "inconsistencia_detectada"
      ]
    }
  },
  required: ["analise_cadastral_e_extracao", "validacao_inss", "validacao_federais"]
};

// ---------------------------------------------------------
// API Endpoints
// ---------------------------------------------------------

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", base_date: "2026-06-27" });
});

// Analytical NFS-e Analysis Endpoint
app.post("/api/analyze-invoice", async (req, res) => {
  try {
    const ai = getGeminiClient();
    const { text, image } = req.body;

    if (!text && !image) {
      return res.status(400).json({ error: "É necessário fornecer o texto ou a imagem da NFS-e para análise." });
    }

    const systemInstruction = `
Você é um auditor fiscal eletrônico e microsserviço analítico altamente especializado em direito tributário brasileiro.
Sua única função é analisar o conteúdo textual ou imagem de uma Nota Fiscal de Serviço eletrônica (NFS-e) e retornar uma validação fiscal extremamente rigorosa com base nas normas federais brasileiras.

Regras Fiscais Brasileiras Obrigatórias para Aplicar na Análise:
1. DATA BASE DA ANÁLISE: 2026-06-27 (Use esta data como referência para cálculos de datas ou análises retroativas, se aplicável).

2. INSS (IN RFB 2.110/2022):
   - Alíquota padrão de 11% (ou 3,5% no caso de empresas desoneradas pela Lei 12.546/2011) retida sobre a base de cálculo.
   - Aplica-se em serviços executados mediante cessão de mão de obra ou empreitada (exemplos: limpeza, conservação, zeladoria, segurança, vigilância, construção civil, copa, portaria, recepção).
   - Simples Nacional: Empresas do Simples Nacional estão DISPENSADAS da retenção de INSS, EXCETO se enquadradas no Anexo IV da LC 123/2006 (como serviços de limpeza, vigilância, obras e conservação), hipótese em que a retenção de 11% CONTINUA SENDO OBRIGATÓRIA.
   - Analise se o serviço prestado se enquadra nessas regras e se a nota destacou o INSS corretamente. Se houve retenção indevida ou falta de retenção devida, marque 'inconsistencia_detectada' como true.

3. IRRF (Imposto de Renda Retido na Fonte - RIR/2018 e Lei 9.430/1996):
   - Alíquota de 1,5% para serviços de profissão regulamentada / técnicos especializados (assessoria, consultoria, engenharia, advocacia, contabilidade, software/TI, ensino, auditoria, etc. conforme Art. 714 do RIR/2018).
   - Alíquota de 1,0% para serviços de limpeza, conservação, segurança, vigilância e locação de mão de obra (conforme Art. 716 do RIR/2018).
   - DISPENSA POR LIMITE: O imposto de renda retido na fonte é dispensado se o valor do IRRF calculado for menor ou igual a R$ 10,00 (Art. 67 da Lei 9.430/1996).
   - SIMPLES NACIONAL: O IRRF não deve ser retido se o prestador for optante pelo Simples Nacional (Art. 1º da Lei 9.430/1996), mesmo se for de natureza técnica ou profissional.
   - Se houver descumprimento, marque 'inconsistencia_detectada' como true.

4. CSRF (PIS, COFINS, CSLL Retidos na Fonte - Lei 10.833/2003, Art. 30):
   - Alíquota conjunta de 4,65% (PIS: 0,65%, COFINS: 3,00%, CSLL: 1,00%) sobre o valor total do serviço.
   - Aplica-se a serviços de assessoria, consultoria, engenharia, segurança, limpeza, manutenção, TI, etc.
   - DISPENSA POR LIMITE: A retenção é dispensada se o valor calculado da CSRF (4,65% do valor total) for menor ou igual a R$ 10,00 (conforme Lei 13.137/2015, que extinguiu o limite de faturamento diário de R$ 5.000, e fixou a dispensa baseada no valor do imposto retido ≤ R$ 10,00 por pagamento).
   - SIMPLES NACIONAL: A retenção de CSRF é DISPENSADA se o prestador for optante pelo Simples Nacional (Art. 30, § 2º da Lei 10.833/2003).
   - Se houver descumprimento (ex: retenção feita para Simples Nacional, ou falta de retenção devida em nota de Lucro Presumido acima do limite), marque 'inconsistencia_detectada' como true.

5. CÁLCULO DO VALOR LÍQUIDO E CONSISTÊNCIA:
   - Valor Líquido Esperado = Valor Total - (INSS Retido + IRRF Retido + CSRF Retido).
   - Verifique se o valor líquido destacado na nota bate matematicamente com essa fórmula usando as retenções reais aplicadas. Se houver erro de cálculo matemático ou retenções incorretas que distorçam o valor líquido, sinalize como inconsistência.

6. RISCO JURÍDICO:
   - Se houver qualquer inconsistência nas retenções federais (IRRF, INSS, CSRF), avalie como Risco Jurídico. O nível de risco deve ser 'Alto' se houver grande valor sonegado ou retido indevidamente, ou se envolver responsabilidade solidária de INSS em cessão de mão de obra; 'Médio' para erros procedimentais ou de alíquotas menores; ou 'Baixo' para pequenas inconsistências ou arredondamentos. Justifique em português de forma clara e formal.

Você deve retornar estritamente e exclusivamente o objeto JSON especificado no responseSchema, sem qualquer introdução, conclusão ou blocos de código Markdown. Toda a justificativa fiscal deve ser baseada rigorosamente nos artigos de lei descritos acima.
`;

    // Setup contents depending on input type (multimodal if image is supplied)
    let contents: any;
    if (image && image.data && image.mimeType) {
      const imagePart = {
        inlineData: {
          mimeType: image.mimeType,
          data: image.data
        }
      };
      const textPart = {
        text: text ? `Analise esta NFS-e conforme as regras fiscais. Dados adicionais em texto: \n${text}` : "Analise esta NFS-e por completo e extraia as informações fiscais estruturadas."
      };
      contents = { parts: [imagePart, textPart] };
    } else {
      contents = `Analise a seguinte NFS-e e retorne a validação tributária estrita:\n\n${text}`;
    }

    // Call Gemini
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.1, // Low temperature for consistent financial analysis
      }
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("O modelo Gemini retornou uma resposta vazia.");
    }

    // Parse response
    const parsedData = JSON.parse(rawText.trim());
    return res.json(parsedData);

  } catch (error: any) {
    console.error("Erro na análise tributária:", error);
    return res.status(500).json({
      error: "Falha na análise da NFS-e",
      details: error.message || error
    });
  }
});

// Vite / Production middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Microsserviço Fiscal] Servidor rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
