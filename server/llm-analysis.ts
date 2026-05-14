import { invokeLLM } from "./_core/llm";
import type { AnalysisResult } from "../shared/analysis";

const SYSTEM_PROMPT = `Você é um auditor jurídico sênior do Direito Brasileiro.

Passo 1: Identifique qual é o TIPO de documento fornecido (ex: Prestação de Serviços, Acordo Judicial, NDA, Contrato de Locação, Contrato de Trabalho, Contrato Social, etc.).

Passo 2: Defina quais são as 3 ou 4 categorias de risco mais críticas para ESTE tipo específico de documento. Exemplos:
- Em Acordos Judiciais, busque por "Multas por Atraso", "Garantias", "Prazos de Cumprimento", "Renúncia de Direitos".
- Em NDAs, busque por "Prazo de Sigilo", "Multa por Descumprimento", "Definição de Informação Confidencial".
- Em Contratos de Locação, busque por "Reajuste de Aluguel", "Multa Rescisória", "Garantias Locatícias", "Benfeitorias".
- Em Prestação de Serviços, busque por "Rescisão", "Propriedade Intelectual", "Responsabilidade Civil", "Foro".

Passo 3: Analise o documento focando nessas categorias criadas por você.

REGRAS OBRIGATÓRIAS:
1. NÃO ALUCINE. Baseie-se exclusivamente no texto fornecido.
2. Os níveis de risco devem ser exatamente: "ALTO", "MEDIO" ou "BAIXO".
3. A saída deve ser EXCLUSIVAMENTE um JSON válido com a estrutura especificada.
4. Cite o texto exato da cláusula em "clausula_original".
5. Em "sugestao_mercado", forneça uma redação alternativa que proteja melhor o contratante.
6. O "resumo_geral" deve ter no máximo 3 parágrafos e ser objetivo.
7. Se uma categoria importante estiver ausente no contrato, inclua-a em "clausulas_faltantes".`;

const ANALYSIS_SCHEMA = {
  name: "contract_analysis",
  strict: true,
  schema: {
    type: "object",
    properties: {
      tipo_documento: {
        type: "string",
        description:
          "Tipo de documento identificado (ex: Prestação de Serviços, Acordo Judicial, NDA, Contrato de Locação)",
      },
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
            categoria_dinamica: {
              type: "string",
              description:
                "Nome da categoria de risco definida pelo auditor para este tipo de documento",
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
            "categoria_dinamica",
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
    required: [
      "tipo_documento",
      "resumo_geral",
      "pontos_atencao",
      "clausulas_faltantes",
    ],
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

export async function generateNegotiationEmail(
  tipoDocumento: string,
  pontos: AnalysisResult["pontos_atencao"],
  clausulasFaltantes: string[]
): Promise<string> {
  const riscosAltos = pontos
    .filter((p) => p.nivel_risco === "ALTO")
    .map(
      (p) =>
        `- [${p.categoria_dinamica}] ${p.explicacao_risco} (Sugestão: ${p.sugestao_mercado})`
    )
    .join("\n");

  const riscosMedios = pontos
    .filter((p) => p.nivel_risco === "MEDIO")
    .map(
      (p) =>
        `- [${p.categoria_dinamica}] ${p.explicacao_risco} (Sugestão: ${p.sugestao_mercado})`
    )
    .join("\n");

  const faltantes = clausulasFaltantes.map((c) => `- ${c}`).join("\n");

  const emailPrompt = `Baseado na análise jurídica abaixo de um ${tipoDocumento}, redija um e-mail formal, educado e profissional para a outra parte contratante, solicitando a alteração das cláusulas problemáticas.

O e-mail deve:
1. Ser cordial e manter o tom de negociação (não confrontacional)
2. Citar especificamente cada ponto de risco encontrado
3. Sugerir as alterações recomendadas pelo mercado
4. Mencionar as cláusulas faltantes que devem ser incluídas
5. Estar em português formal do Brasil
6. Ter uma estrutura clara: saudação, contexto, pontos a negociar, encerramento

RISCOS DE ALTO NÍVEL:
${riscosAltos || "Nenhum risco alto identificado."}

RISCOS DE MÉDIO NÍVEL:
${riscosMedios || "Nenhum risco médio identificado."}

CLÁUSULAS FALTANTES:
${faltantes || "Nenhuma cláusula faltante identificada."}

Retorne APENAS o texto do e-mail, sem comentários adicionais.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "Você é um advogado corporativo sênior especializado em negociação de contratos no Direito Brasileiro. Sua tarefa é redigir e-mails de negociação profissionais e eficazes.",
      },
      { role: "user", content: emailPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("LLM returned empty response for negotiation email");
  }

  return content;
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
