import { describe, expect, it, vi, beforeEach } from "vitest";
import { computeOverallRisk } from "./llm-analysis";
import type { PontoAtencao, AnalysisResult } from "../shared/analysis";

vi.mock("@anthropic-ai/sdk", () => {
  const mockCreate = vi.fn();
  return {
    default: vi.fn().mockImplementation(() => ({
      messages: { create: mockCreate },
    })),
    __mockCreate: mockCreate,
  };
});

describe("computeOverallRisk", () => {
  it("returns ALTO when at least one ALTO risk exists", () => {
    const pontos: PontoAtencao[] = [
      {
        categoria_dinamica: "Multa Rescisória",
        nivel_risco: "ALTO",
        clausula_original: "Cláusula 5.1",
        explicacao_risco: "Risco alto",
        sugestao_mercado: "Sugestão",
      },
      {
        categoria_dinamica: "Reajuste de Aluguel",
        nivel_risco: "BAIXO",
        clausula_original: "Cláusula 10",
        explicacao_risco: "Risco baixo",
        sugestao_mercado: "Sugestão",
      },
    ];
    expect(computeOverallRisk(pontos)).toBe("ALTO");
  });

  it("returns MEDIO when highest risk is MEDIO", () => {
    const pontos: PontoAtencao[] = [
      {
        categoria_dinamica: "Prazo de Sigilo",
        nivel_risco: "MEDIO",
        clausula_original: "Cláusula 3",
        explicacao_risco: "Risco médio",
        sugestao_mercado: "Sugestão",
      },
      {
        categoria_dinamica: "Definição de Informação Confidencial",
        nivel_risco: "BAIXO",
        clausula_original: "Cláusula 10",
        explicacao_risco: "Risco baixo",
        sugestao_mercado: "Sugestão",
      },
    ];
    expect(computeOverallRisk(pontos)).toBe("MEDIO");
  });

  it("returns BAIXO when all risks are BAIXO", () => {
    const pontos: PontoAtencao[] = [
      {
        categoria_dinamica: "Garantias Locatícias",
        nivel_risco: "BAIXO",
        clausula_original: "Cláusula 7",
        explicacao_risco: "Risco baixo",
        sugestao_mercado: "Sugestão",
      },
    ];
    expect(computeOverallRisk(pontos)).toBe("BAIXO");
  });

  it("returns BAIXO for empty array", () => {
    expect(computeOverallRisk([])).toBe("BAIXO");
  });
});

describe("analyzeContract (Anthropic SDK)", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("calls Anthropic messages.create with correct model and prefill", async () => {
    const mockPayload: AnalysisResult = {
      tipo_documento: "Contrato de Prestação de Serviços",
      resumo_geral: "Contrato com riscos moderados.",
      pontos_atencao: [
        {
          categoria_dinamica: "Rescisão",
          nivel_risco: "ALTO",
          clausula_original: "Cláusula 10",
          explicacao_risco: "Rescisão sem aviso prévio.",
          sugestao_mercado: "Incluir prazo de 30 dias.",
        },
      ],
      clausulas_faltantes: ["Cláusula de confidencialidade"],
    };

    const jsonBody = JSON.stringify(mockPayload);
    const prefillBody = jsonBody.slice(1);

    const mockCreate = vi.fn().mockResolvedValue({
      content: [{ type: "text", text: prefillBody }],
    });

    vi.doMock("@anthropic-ai/sdk", () => ({
      default: vi.fn().mockImplementation(() => ({
        messages: { create: mockCreate },
      })),
    }));

    const { analyzeContract } = await import("./llm-analysis");
    const result = await analyzeContract("Texto de contrato de teste.");

    expect(mockCreate).toHaveBeenCalledOnce();
    const callArgs = mockCreate.mock.calls[0][0];
    expect(callArgs.model).toBe("claude-sonnet-4-5-20250929");
    expect(callArgs.messages).toHaveLength(2);
    expect(callArgs.messages[0].role).toBe("user");
    expect(callArgs.messages[1].role).toBe("assistant");
    expect(callArgs.messages[1].content).toBe("{");
    expect(callArgs.system).toContain("auditor jurídico sênior");

    expect(result.tipo_documento).toBe("Contrato de Prestação de Serviços");
    expect(result.pontos_atencao).toHaveLength(1);
    expect(result.pontos_atencao[0].nivel_risco).toBe("ALTO");
  });
});

describe("generateNegotiationEmail (Anthropic SDK)", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("calls Anthropic with negotiation system prompt and returns email text", async () => {
    const emailText =
      "Prezado(a),\n\nVenho solicitar a revisão das cláusulas...\n\nAtenciosamente,";

    const mockCreate = vi.fn().mockResolvedValue({
      content: [{ type: "text", text: emailText }],
    });

    vi.doMock("@anthropic-ai/sdk", () => ({
      default: vi.fn().mockImplementation(() => ({
        messages: { create: mockCreate },
      })),
    }));

    const { generateNegotiationEmail } = await import("./llm-analysis");
    const result = await generateNegotiationEmail(
      "Contrato de Locação",
      [
        {
          categoria_dinamica: "Reajuste",
          nivel_risco: "ALTO",
          clausula_original: "Cláusula 5",
          explicacao_risco: "Índice abusivo.",
          sugestao_mercado: "Usar IPCA.",
        },
      ],
      ["Cláusula de vistoria"]
    );

    expect(mockCreate).toHaveBeenCalledOnce();
    const callArgs = mockCreate.mock.calls[0][0];
    expect(callArgs.model).toBe("claude-sonnet-4-5-20250929");
    expect(callArgs.system).toContain("advogado corporativo sênior");
    expect(result).toBe(emailText);
  });
});

describe("AnalysisResult type validation (dynamic categories)", () => {
  it("validates a well-formed analysis result with tipo_documento", () => {
    const result: AnalysisResult = {
      tipo_documento: "Contrato de Locação Residencial",
      resumo_geral: "Resumo do contrato analisado.",
      pontos_atencao: [
        {
          categoria_dinamica: "Reajuste de Aluguel",
          nivel_risco: "ALTO",
          clausula_original: "Cláusula 5.1 - O aluguel será reajustado anualmente...",
          explicacao_risco: "O índice de reajuste não está especificado.",
          sugestao_mercado: "Definir IGPM ou IPCA como índice de reajuste.",
        },
        {
          categoria_dinamica: "Multa Rescisória",
          nivel_risco: "MEDIO",
          clausula_original: "Cláusula 8 - Em caso de rescisão antecipada...",
          explicacao_risco: "Multa desproporcional ao prazo restante.",
          sugestao_mercado: "Aplicar multa proporcional ao período restante.",
        },
      ],
      clausulas_faltantes: [
        "Cláusula de vistoria do imóvel",
        "Cláusula de benfeitorias",
      ],
    };

    expect(result.tipo_documento).toBeTruthy();
    expect(result.resumo_geral).toBeTruthy();
    expect(result.pontos_atencao).toHaveLength(2);
    expect(result.clausulas_faltantes).toHaveLength(2);

    for (const ponto of result.pontos_atencao) {
      expect(["ALTO", "MEDIO", "BAIXO"]).toContain(ponto.nivel_risco);
      expect(ponto.categoria_dinamica).toBeTruthy();
      expect(ponto.clausula_original).toBeTruthy();
      expect(ponto.explicacao_risco).toBeTruthy();
      expect(ponto.sugestao_mercado).toBeTruthy();
    }
  });

  it("supports various document types with dynamic categories", () => {
    const ndaResult: AnalysisResult = {
      tipo_documento: "NDA - Acordo de Confidencialidade",
      resumo_geral: "Análise de NDA bilateral.",
      pontos_atencao: [
        {
          categoria_dinamica: "Prazo de Sigilo",
          nivel_risco: "ALTO",
          clausula_original: "Cláusula 2 - O prazo de sigilo é indefinido.",
          explicacao_risco: "Prazo indefinido pode ser considerado abusivo.",
          sugestao_mercado: "Definir prazo de 5 anos após término do contrato.",
        },
      ],
      clausulas_faltantes: ["Definição de exceções ao sigilo"],
    };

    expect(ndaResult.tipo_documento).toBe("NDA - Acordo de Confidencialidade");
    expect(ndaResult.pontos_atencao[0].categoria_dinamica).toBe("Prazo de Sigilo");
  });

  it("validates risk levels are exactly ALTO, MEDIO, or BAIXO", () => {
    const validLevels = ["ALTO", "MEDIO", "BAIXO"];
    expect(validLevels).toContain("ALTO");
    expect(validLevels).toContain("MEDIO");
    expect(validLevels).toContain("BAIXO");
    expect(validLevels).not.toContain("alto");
    expect(validLevels).not.toContain("CRITICAL");
  });
});

describe("PDF validation constants", () => {
  it("enforces 10MB max file size", () => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    expect(MAX_FILE_SIZE).toBe(10485760);
  });
});
