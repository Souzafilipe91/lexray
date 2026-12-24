import Anthropic from "@anthropic-ai/sdk";
import { ENV } from "./_core/env";
import type { AnalysisResult } from "../shared/analysis";

function getClient(): Anthropic {
  if (!ENV.anthropicApiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set");
  }
  return new Anthropic({ apiKey: ENV.anthropicApiKey });
}

const MODEL = "claude-haiku-4-5-20251001";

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
3. A saída deve ser EXCLUSIVAMENTE um JSON válido com a estrutura especificada abaixo. Nenhum texto antes ou depois.
4. Cite o texto exato da cláusula em "clausula_original".
5. Em "sugestao_mercado", forneça uma redação alternativa que proteja melhor o contratante.
6. O "resumo_geral" deve ter no máximo 3 parágrafos e ser objetivo.
7. Se uma categoria importante estiver ausente no contrato, inclua-a em "clausulas_faltantes".

ESTRUTURA JSON OBRIGATÓRIA:
{
  "tipo_documento": "Nome do tipo de contrato identificado",
  "resumo_geral": "Resumo do risco geral em até 3 parágrafos",
  "pontos_atencao": [
    {
      "categoria_dinamica": "Nome da categoria de risco definida por você",
      "nivel_risco": "ALTO",
      "clausula_original": "Texto exato da cláusula no contrato",
      "explicacao_risco": "Explicação detalhada do risco identificado",
      "sugestao_mercado": "Sugestão de redação alternativa"
    }
  ],
  "clausulas_faltantes": ["Cláusula importante ausente no contrato"]
}`;

export async function analyzeContract(
  contractText: string
): Promise<AnalysisResult> {
  const client = getClient();

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Analise o seguinte contrato e retorne a análise estruturada em JSON:\n\n${contractText}`,
      },
      {
        role: "assistant",
        content: "{",
      },
    ],
  });

  const firstBlock = response.content[0];
  if (!firstBlock || firstBlock.type !== "text") {
    throw new Error("Anthropic returned empty or non-text response");
  }

  const rawJson = "{" + firstBlock.text;

  let parsed: AnalysisResult;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    console.error("[LLM] JSON parse failed. Raw response:\n", rawJson.slice(0, 500));
    const jsonMatch = rawJson.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not extract valid JSON from Anthropic response");
    }
    parsed = JSON.parse(jsonMatch[0]);
  }

  return parsed;
}

export async function generateNegotiationEmail(
  tipoDocumento: string,
  pontos: AnalysisResult["pontos_atencao"],
  clausulasFaltantes: string[]
): Promise<string> {
  const client = getClient();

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

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system:
      "Você é um advogado corporativo sênior especializado em negociação de contratos no Direito Brasileiro. Sua tarefa é redigir e-mails de negociação profissionais e eficazes.",
    messages: [{ role: "user", content: emailPrompt }],
  });

  const firstBlock = response.content[0];
  if (!firstBlock || firstBlock.type !== "text") {
    throw new Error("Anthropic returned empty response for negotiation email");
  }

  return firstBlock.text;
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
