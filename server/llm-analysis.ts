import { invokeLLM } from "./_core/llm";
import type { AnalysisResult } from "../shared/analysis";

const SYSTEM_PROMPT = `Você é um auditor jurídico sênior especializado em contratos de prestação de serviços (Direito Brasileiro). Analise o texto do contrato fornecido e identifique riscos para o contratante.

REGRAS OBRIGATÓRIAS:
1. NÃO ALUCINE. Baseie-se exclusivamente no texto fornecido.
2. Analise obrigatoriamente os 4 pilares: Rescisão, Propriedade Intelectual, Responsabilidade Civil e Foro.
3. Se um pilar não estiver presente no contrato, inclua-o em "clausulas_faltantes".
4. Os níveis de risco devem ser exatamente: "ALTO", "MEDIO" ou "BAIXO".
5. A saída deve ser EXCLUSIVAMENTE um JSON válido com a estrutura especificada.
6. Cite o texto exato da cláusula em "clausula_original".
7. Em "sugestao_mercado", forneça uma redação alternativa que proteja melhor o contratante.
8. O "resumo_geral" deve ter no máximo 3 parágrafos e ser objetivo.`;

const ANALYSIS_SCHEMA = {
  name: "contract_analysis",
  strict: true,
  schema: {
    type: "object",
    properties: {
      resumo_geral: {
        type: "string",
        description: "Resumo geral da análise do contrato em até 3 parágrafos",
      },
      pontos_atencao: {
        type: "array",
        description: "Lista de pontos de atenção identificados no contrato",
        items: {
          type: "object",
          properties: {
            categoria: {
              type: "string",
              description:
                "Categoria do ponto de atenção (ex: Rescisão, Propriedade Intelectual, Responsabilidade Civil, Foro)",
            },
            nivel_risco: {
              type: "string",
              enum: ["ALTO", "MEDIO", "BAIXO"],
              description: "Nível de risco: ALTO, MEDIO ou BAIXO",
            },
            clausula_original: {
              type: "string",
              description: "Texto exato da cláusula no contrato",
            },
            explicacao_risco: {
              type: "string",
              description: "Explicação detalhada do risco identificado",
            },
            sugestao_mercado: {
              type: "string",
              description:
                "Sugestão de redação alternativa que proteja melhor o contratante",
            },
          },
          required: [
            "categoria",
            "nivel_risco",
            "clausula_original",
            "explicacao_risco",
            "sugestao_mercado",
          ],
          additionalProperties: false,
        },
      },
      clausulas_faltantes: {
        type: "array",
        description:
          "Lista de cláusulas importantes que estão ausentes no contrato",
        items: {
          type: "string",
        },
      },
    },
    required: ["resumo_geral", "pontos_atencao", "clausulas_faltantes"],
    additionalProperties: false,
  },
};

export async function analyzeContract(
  contractText: string
): Promise<AnalysisResult> {
  const response = await invokeLLM({
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Analise o seguinte contrato e retorne a análise estruturada em JSON:\n\n${contractText}`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: ANALYSIS_SCHEMA,
    },
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("LLM returned empty or invalid response");
  }

  const parsed: AnalysisResult = JSON.parse(content);
  return parsed;
}

export function computeOverallRisk(
  pontos: AnalysisResult["pontos_atencao"]
): string {
  if (!pontos || pontos.length === 0) return "BAIXO";

  const hasAlto = pontos.some((p) => p.nivel_risco === "ALTO");
  const hasMedio = pontos.some((p) => p.nivel_risco === "MEDIO");

  if (hasAlto) return "ALTO";
  if (hasMedio) return "MEDIO";
  return "BAIXO";
}
